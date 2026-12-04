import frappe
from frappe import _
from frappe.model.delete_doc import get_dynamic_linked_docs, get_linked_docs


HRMS_APP = "hrms"


def _get_hrms_business_doctypes():
	modules = frappe.get_all(
		"Module Def",
		filters={"app_name": HRMS_APP},
		pluck="name",
	)
	if not modules:
		frappe.throw(_("The HRMS app is not installed."))

	doctypes = frappe.get_all(
		"DocType",
		filters={
			"module": ["in", modules],
			"istable": 0,
			"issingle": 0,
		},
		fields=["name"],
		order_by="name",
	)

	return [
		doctype.name for doctype in doctypes if not frappe.get_meta(doctype.name).is_virtual
	]


@frappe.whitelist(methods=["POST"])
def clear_hrms_demo_data():
	if frappe.session.user != "Administrator" and "System Manager" not in frappe.get_roles():
		frappe.throw(_("Only System Managers can clear HRMS demo data."), frappe.PermissionError)

	doctypes = _get_hrms_business_doctypes()
	submitted_records = []
	for doctype in doctypes:
		names = frappe.get_all(
			doctype,
			filters={"docstatus": 1},
			pluck="name",
			limit=1,
		)
		if names:
			submitted_records.append(f"{doctype} {names[0]}")

	if submitted_records:
		frappe.throw(
			_(
				"Submitted HRMS records must be handled before clearing. No records were deleted. "
				"Examples: {0}"
			).format(", ".join(submitted_records[:10]))
		)

	pending = [
		(doctype, name)
		for doctype in doctypes
		for name in frappe.get_all(doctype, pluck="name", order_by="name")
	]
	deleted_count = 0

	while pending:
		remaining = []
		deleted_this_pass = False

		for doctype, name in pending:
			doc = frappe.get_doc(doctype, name)
			if get_linked_docs(doc) or get_dynamic_linked_docs(doc):
				remaining.append((doctype, name))
				continue

			frappe.delete_doc(
				doctype,
				name,
				ignore_permissions=True,
				ignore_missing=False,
			)
			deleted_count += 1
			deleted_this_pass = True

		if remaining and not deleted_this_pass:
			blocked_records = ", ".join(
				f"{doctype} {name}" for doctype, name in remaining[:10]
			)
			frappe.throw(
				_(
					"Some HRMS records are linked to records that must be preserved, so the clear "
					"was cancelled and no data was deleted. Examples: {0}"
				).format(blocked_records)
			)

		pending = remaining

	return _("Cleared {0} HRMS records.").format(deleted_count)

if (!window.hrmsDashboardFrontendLoading) {
	window.hrmsDashboardFrontendLoading = true;

	const script = document.createElement("script");
	script.type = "module";
	script.src = `/assets/hrms_dashboard/frontend/index.js?v=${encodeURIComponent(
		window._version_number || Date.now()
	)}`;
	script.onerror = () => {
		window.hrmsDashboardFrontendLoading = false;
		console.error("HRMS Dashboard frontend failed to load.");
	};

	document.head.appendChild(script);
}

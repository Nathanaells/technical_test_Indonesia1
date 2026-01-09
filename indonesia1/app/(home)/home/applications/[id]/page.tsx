import { getApplicationDetailAction } from "@/app/actions/applications";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ApplicationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const result = await getApplicationDetailAction(parseInt(params.id));

  if (!result.success || !result.data) {
    notFound();
  }

  const app = result.data;

  const getRiskStatusColor = (status: string | null) => {
    if (!status) return "bg-gray-100 text-gray-800";
    switch (status) {
      case "LOW":
        return "bg-green-100 text-green-800 border-green-300";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "HIGH":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getScoreColor = (score: number | null) => {
    if (score === null) return "text-gray-500";
    if (score < 55) return "text-red-600";
    if (score <= 70) return "text-yellow-600";
    return "text-green-600";
  };

  // Group selected options by group
  const groupedOptions: { [key: string]: any[] } = {};
  if (app.selectedOptions) {
    app.selectedOptions.forEach((selected: any) => {
      const groupName = selected.option.groupItem.group.name;
      if (!groupedOptions[groupName]) {
        groupedOptions[groupName] = [];
      }
      groupedOptions[groupName].push(selected);
    });
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Application Detail</h1>
        <Link
          href="/home"
          className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
        >
          ← Back to List
        </Link>
      </div>

      {/* Application Info Card */}
      <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-sm font-medium text-gray-500">
              Application No
            </label>
            <p className="text-lg font-semibold text-gray-800">
              {app.application_no}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Application Name
            </label>
            <p className="text-lg font-semibold text-gray-800">
              {app.application_name}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Created At
            </label>
            <p className="text-lg text-gray-800">
              {new Date(app.createdAt).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Last Updated
            </label>
            <p className="text-lg text-gray-800">
              {new Date(app.updatedAt).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        {app.notes && (
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-500">Notes</label>
            <p className="text-gray-800 mt-1">{app.notes}</p>
          </div>
        )}

        {/* Score Card */}
        <div className="border-t pt-6 mt-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center p-6 bg-gray-50 rounded-lg">
              <label className="text-sm font-medium text-gray-500 block mb-2">
                Credit Score
              </label>
              {app.score !== null ? (
                <p className={`text-5xl font-bold ${getScoreColor(app.score)}`}>
                  {app.score.toFixed(2)}
                </p>
              ) : (
                <p className="text-3xl text-gray-400">Not Calculated</p>
              )}
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-lg">
              <label className="text-sm font-medium text-gray-500 block mb-2">
                Risk Status
              </label>
              {app.risk_status ? (
                <span
                  className={`inline-block px-6 py-3 text-2xl font-bold rounded-lg border-2 ${getRiskStatusColor(
                    app.risk_status
                  )}`}
                >
                  {app.risk_status}
                </span>
              ) : (
                <p className="text-3xl text-gray-400">-</p>
              )}
            </div>
          </div>
        </div>

        {/* Risk Explanation */}
        {app.score !== null && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Risk Assessment:</strong>{" "}
              {app.score < 55
                ? "High Risk - Score below 55 indicates significant credit risk."
                : app.score <= 70
                ? "Medium Risk - Score between 55-70 indicates moderate credit risk."
                : "Low Risk - Score above 70 indicates low credit risk."}
            </p>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <Link
            href={`/home/applications/${app.id}/edit`}
            className="flex-1 text-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Edit Application
          </Link>
        </div>
      </div>

      {/* Selected Options by Group */}
      {app.selectedOptions && app.selectedOptions.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Selected Options
          </h2>

          <div className="space-y-6">
            {Object.keys(groupedOptions)
              .sort()
              .map((groupName) => (
                <div
                  key={groupName}
                  className="border-b border-gray-200 pb-6 last:border-b-0"
                >
                  <h3 className="text-lg font-semibold text-blue-600 mb-4">
                    {groupName}
                  </h3>
                  <div className="space-y-3">
                    {groupedOptions[groupName].map((selected: any) => (
                      <div
                        key={selected.id}
                        className="flex justify-between items-start bg-gray-50 p-4 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">
                            {selected.option.groupItem.name}
                          </p>
                          <p className="text-gray-700 mt-1">
                            {selected.option.label}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-sm text-gray-500">Option Weight</p>
                          <p className="text-lg font-semibold text-blue-600">
                            {selected.option.weight}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

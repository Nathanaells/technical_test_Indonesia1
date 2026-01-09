"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApplication() {
      try {
        const resolvedParams = await params;
        const applicationId = resolvedParams.id;

        const response = await fetch(`/api/applications/${applicationId}`);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          setError(errorData.message || "Failed to load application");
          setLoading(false);
          return;
        }

        const result = await response.json();

        if (!result.success || !result.data) {
          setError("Application not found");
          setLoading(false);
          return;
        }

        setApp(result.data);
      } catch (err) {
        setError("Failed to load application");
      } finally {
        setLoading(false);
      }
    }

    loadApplication();
  }, [params]);

  // Show loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-black">Loading application...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="max-w-5xl mx-auto mt-10">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-red-800 mb-2">Error</h2>
          <p className="text-red-700">{error}</p>
          <div className="mt-4 flex gap-3">
            <Link
              href="/home"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If no app data, return null
  if (!app) {
    return null;
  }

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

  const groupedOptions: { [key: string]: any[] } = {};
  if (app.applicationOptions) {
    app.applicationOptions.forEach((appOption: any) => {
      const groupName = appOption.option.groupItem.group.name;
      if (!groupedOptions[groupName]) {
        groupedOptions[groupName] = [];
      }
      groupedOptions[groupName].push(appOption);
    });
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-black">Application Detail</h1>
        <Link
          href="/home"
          className="px-4 py-2 border border-gray-300 rounded-lg text-black hover:bg-gray-50 transition"
        >
          ← Back to List
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
        <h2 className="text-2xl font-bold text-black mb-6">
          Personal Information
        </h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-medium text-gray-500">
              Application No
            </label>
            <p className="text-lg font-semibold text-black">
              {app.application_no || "N/A"}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Name</label>
            <p className="text-lg font-semibold text-black">{app.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Birth Place
            </label>
            <p className="text-lg text-black">{app.birth_place}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Birth Date
            </label>
            <p className="text-lg text-black">
              {new Date(app.birth_date).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Gender</label>
            <p className="text-lg text-black">
              {app.gender === "LAKI_LAKI" ? "Laki-laki" : "Perempuan"}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Post Code
            </label>
            <p className="text-lg text-black">{app.post_code}</p>
          </div>
          <div className="col-span-2">
            <label className="text-sm font-medium text-gray-500">Address</label>
            <p className="text-lg text-black">{app.address}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Created At
            </label>
            <p className="text-lg text-black">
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
            <p className="text-lg text-black">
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

        <div className="border-t pt-6 mt-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center p-6 bg-gray-50 rounded-lg">
              <label className="text-sm font-medium text-gray-500 block mb-2">
                Credit Score
              </label>
              {app.total_score !== null ? (
                <p
                  className={`text-5xl font-bold ${getScoreColor(
                    app.total_score
                  )}`}
                >
                  {app.total_score.toFixed(2)}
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

        {app.total_score !== null && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Risk Assessment:</strong>{" "}
              {app.total_score < 55
                ? "High Risk - Score below 55 indicates significant credit risk."
                : app.total_score <= 70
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

      {app.applicationOptions && app.applicationOptions.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-black mb-6">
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
                    {groupedOptions[groupName].map((appOption: any) => (
                      <div
                        key={appOption.id}
                        className="flex justify-between items-start bg-gray-50 p-4 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-black">
                            {appOption.option.groupItem.name}
                          </p>
                          <p className="text-black mt-1">
                            {appOption.option.label}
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

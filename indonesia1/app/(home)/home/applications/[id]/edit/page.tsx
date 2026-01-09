"use client";

import {
  getApplicationDetailAction,
  getOptionsAction,
  updateApplicationAction,
} from "@/app/actions/applications";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Option = {
  id: number;
  label: string;
  weight: number;
};

type GroupItem = {
  id: number;
  name: string;
  weight: number;
  options: Option[];
};

type Group = {
  id: number;
  name: string;
  weight: number;
  groupItems: GroupItem[];
};

export default function EditApplicationPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [applicationName, setApplicationName] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<{
    [key: number]: number;
  }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      const [optionsResult, appResult] = await Promise.all([
        getOptionsAction(),
        getApplicationDetailAction(parseInt(params.id)),
      ]);

      if (optionsResult.success && optionsResult.data) {
        setGroups(optionsResult.data.groups);
      }

      if (appResult.success && appResult.data) {
        setApplicationName(appResult.data.application_name);
        setNotes(appResult.data.notes || "");

        // Populate selected options
        if (appResult.data.selectedOptions) {
          const options: { [key: number]: number } = {};
          appResult.data.selectedOptions.forEach((selected: any) => {
            const groupItemId = selected.option.groupItem.id;
            options[groupItemId] = selected.option.id;
          });
          setSelectedOptions(options);
        }
      }

      setLoading(false);
    }
    loadData();
  }, [params.id]);

  const currentGroup = groups[currentStep];
  const totalSteps = groups.length;
  const isLastStep = currentStep === totalSteps - 1;

  function handleOptionSelect(groupItemId: number, optionId: number) {
    setSelectedOptions((prev) => ({
      ...prev,
      [groupItemId]: optionId,
    }));
  }

  function canProceed() {
    if (currentStep === -1) {
      return applicationName.trim().length > 0;
    }

    if (!currentGroup) return false;

    return currentGroup.groupItems.every(
      (item) => selectedOptions[item.id] !== undefined
    );
  }

  async function handleNext() {
    if (currentStep === -1) {
      setCurrentStep(0);
      return;
    }

    if (isLastStep) {
      await handleSubmit();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  }

  function handleBack() {
    if (currentStep === 0) {
      setCurrentStep(-1);
    } else {
      setCurrentStep((prev) => prev - 1);
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError("");

    const optionIds = Object.values(selectedOptions);

    const result = await updateApplicationAction(parseInt(params.id), {
      application_name: applicationName,
      notes: notes,
      selected_options: optionIds,
    });

    setSubmitting(false);

    if (result.success) {
      router.push("/home");
    } else {
      setError(result.message);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  // Step -1: Application Info
  if (currentStep === -1) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Edit Application
          </h1>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Application Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={applicationName}
                onChange={(e) => setApplicationName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., KPR Rumah Jakarta"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                placeholder="Additional notes..."
              />
            </div>
          </div>

          <div className="flex justify-between mt-8">
            <button
              onClick={() => router.back()}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next: Update Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Steps 0-5: Group Forms
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-bold text-gray-800">
              {currentGroup?.name}
            </h2>
            <span className="text-sm text-gray-500">
              Step {currentStep + 1} of {totalSteps}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Weight: {currentGroup?.weight}%
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Group Items */}
        <div className="space-y-8">
          {currentGroup?.groupItems.map((item) => (
            <div
              key={item.id}
              className="border-b border-gray-200 pb-6 last:border-b-0"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-1">
                {item.name}
                <span className="text-sm text-gray-500 font-normal ml-2">
                  (Weight: {item.weight}%)
                </span>
              </h3>
              <div className="space-y-2 mt-4">
                {item.options.map((option) => (
                  <label
                    key={option.id}
                    className={`flex items-start p-4 border rounded-lg cursor-pointer transition ${
                      selectedOptions[item.id] === option.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300 hover:border-blue-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`item-${item.id}`}
                      value={option.id}
                      checked={selectedOptions[item.id] === option.id}
                      onChange={() => handleOptionSelect(item.id, option.id)}
                      className="mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-800">
                        {option.label}
                      </div>
                      <div className="text-sm text-gray-500">
                        Score Weight: {option.weight}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={handleBack}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={!canProceed() || submitting}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting
              ? "Updating..."
              : isLastStep
              ? "Update Application"
              : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}

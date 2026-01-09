"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, use } from "react";
import toast from "react-hot-toast";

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
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const applicationId = resolvedParams.id;
  const router = useRouter();
  const [groups, setGroups] = useState<Group[]>([]);
  const [currentStep, setCurrentStep] = useState(-1);

  const [name, setName] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"LAKI_LAKI" | "PEREMPUAN">("LAKI_LAKI");
  const [address, setAddress] = useState("");
  const [postCode, setPostCode] = useState("");

  const [selectedOptions, setSelectedOptions] = useState<{
    [key: number]: number;
  }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const optionsResponse = await fetch("/api/options");
        const optionsResult = await optionsResponse.json();

        if (optionsResult.success && optionsResult.data) {
          setGroups(optionsResult.data.groups);
        }

        const appResponse = await fetch(`/api/applications/${applicationId}`);
        const appResult = await appResponse.json();

        if (appResult.success && appResult.data) {
          const app = appResult.data;

          console.log("Populating form with data:", {
            name: app.name,
            birth_place: app.birth_place,
            birth_date: app.birth_date,
            gender: app.gender,
            address: app.address,
            post_code: app.post_code,
          });

          setName(app.name || "");
          setBirthPlace(app.birth_place || "");
          setBirthDate(app.birth_date ? app.birth_date.split("T")[0] : "");
          setGender(app.gender || "LAKI_LAKI");
          setAddress(app.address || "");
          setPostCode(app.post_code || "");

          if (app.applicationOptions) {
            const options: { [key: number]: number } = {};
            app.applicationOptions.forEach((appOption: any) => {
              if (appOption.option && appOption.option.groupItem) {
                const groupItemId = appOption.option.groupItem.id;
                options[groupItemId] = appOption.option.id;
              }
            });
            setSelectedOptions(options);
            console.log("Selected options populated:", options);
          }
        }
      } catch (error) {
        setError("Failed to load application data");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [applicationId]);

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
      return (
        name.trim().length > 0 &&
        birthPlace.trim().length > 0 &&
        birthDate.length > 0 &&
        address.trim().length > 0 &&
        postCode.trim().length > 0
      );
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
    const loadingToast = toast.loading("Updating application...");

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          birth_place: birthPlace,
          birth_date: birthDate,
          gender,
          address,
          post_code: postCode,
          option_ids: optionIds,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Application updated successfully!", {
          id: loadingToast,
        });
        setTimeout(() => {
          router.push("/home");
        }, 500);
      } else {
        toast.error(result.message || "Failed to update application", {
          id: loadingToast,
        });
        setError(result.message || "Failed to update application");
      }
    } catch (error) {
      toast.error("An error occurred while updating the application", {
        id: loadingToast,
      });
      setError("An error occurred while updating the application");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (currentStep === -1) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-black mb-6">
            Edit Application - Personal Information
          </h1>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Nama <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  placeholder="e.g., John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Tempat Lahir <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  placeholder="e.g., Jakarta"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Tanggal Lahir <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Jenis Kelamin <span className="text-red-500">*</span>
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "LAKI_LAKI" | "PEREMPUAN")
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                  required
                >
                  <option value="LAKI_LAKI">Laki-laki</option>
                  <option value="PEREMPUAN">Perempuan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Alamat <span className="text-red-500">*</span>
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                rows={3}
                placeholder="Alamat lengkap"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Kode Pos <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={postCode}
                onChange={(e) => setPostCode(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="e.g., 12345"
                maxLength={5}
                required
              />
            </div>
          </div>

          <div className="flex justify-between mt-8">
            <button
              onClick={() => router.back()}
              className="px-6 py-3 border border-gray-300 rounded-lg text-black hover:bg-gray-50 transition"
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
            <h2 className="text-2xl font-bold text-black">
              {currentGroup?.name}
            </h2>
            <span className="text-sm text-black">
              Step {currentStep + 1} of {totalSteps}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            />
          </div>
          <p className="text-sm text-black mt-2">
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
              <h3 className="text-lg font-semibold text-black mb-1">
                {item.name}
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
                      <div className="font-medium text-black">
                        {option.label}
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
            className="px-6 py-3 border border-gray-300 rounded-lg text-black hover:bg-gray-50 transition"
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

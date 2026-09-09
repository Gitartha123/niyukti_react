import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { updateManageAppInputField } from "../../../api/managedataApi";

const schema = z.object({
  fieldlabel: z.string().trim().min(1, "Field Label is required").max(100, "Field Label cannot exceed 100 characters"),
  fieldlength: z.coerce.number().min(1, "Field Length must be greater than 0"),
  input_type: z.string().min(1, "Input Type is required").max(30, "Input Type cannot exceed 30 characters"),
  is_date: z.boolean(),
});

type FormData = z.infer<typeof schema>;

const EditAppInputField: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  
  // Try to get data from location state (passed from ManageAppInputField)
  const itemState = location.state as any;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fieldlabel: "",
      fieldlength: 10,
      input_type: "text",
      is_date: false,
    },
  });

  // Pre-fill form
  useEffect(() => {
    if (itemState) {
      reset({
        fieldlabel: itemState.fieldlabel || "",
        fieldlength: itemState.fieldlength || 10,
        input_type: itemState.input_type || "text",
        is_date: itemState.is_date === 1 || itemState.is_date === true,
      });
    }
  }, [itemState, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) => updateManageAppInputField(id!, data),
    onSuccess: () => {
      toast.success("Application Input Field updated successfully");
      queryClient.invalidateQueries({ queryKey: ['manage-app-input'] });
      navigate("/master-data/edit-input");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update field");
    },
  });

  const onSubmit = (data: FormData) => {
    mutation.mutate(data);
  };

  return (
    <MasterdataPageLayout title="Edit Application Input Field">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Field Name (Read-only reference) */}
            {itemState?.fieldname && (
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Field Name (Code)
                </label>
                <div className="w-full px-4 py-2 border rounded-lg bg-gray-100 dark:bg-slate-700 dark:border-slate-600 text-gray-600 dark:text-gray-400">
                  {itemState.fieldname}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Field Label <span className="text-red-500">*</span>
              </label>
              <Controller
                name="fieldlabel"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="text"
                    placeholder="Enter field label"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-slate-700 dark:border-slate-600 text-gray-900 dark:text-white"
                  />
                )}
              />
              {errors.fieldlabel && (
                <p className="text-red-500 text-sm mt-1">{errors.fieldlabel.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Field Length <span className="text-red-500">*</span>
              </label>
              <Controller
                name="fieldlength"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    type="number"
                    placeholder="Enter field length"
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-slate-700 dark:border-slate-600 text-gray-900 dark:text-white"
                  />
                )}
              />
              {errors.fieldlength && (
                <p className="text-red-500 text-sm mt-1">{errors.fieldlength.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Input Type <span className="text-red-500">*</span>
              </label>
              <Controller
                name="input_type"
                control={control}
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-slate-700 dark:border-slate-600 text-gray-900 dark:text-white"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="email">Email</option>
                    <option value="date">Date</option>
                    <option value="select">Select (Dropdown)</option>
                    <option value="radio">Radio</option>
                    <option value="checkbox">Checkbox</option>
                    <option value="textarea">Textarea</option>
                    <option value="file">File</option>
                  </select>
                )}
              />
              {errors.input_type && (
                <p className="text-red-500 text-sm mt-1">{errors.input_type.message}</p>
              )}
            </div>

            <div className="space-y-1 flex items-center h-full pt-6">
              <Controller
                name="is_date"
                control={control}
                render={({ field: { value, onChange, ...field } }) => (
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => onChange(e.target.checked)}
                      {...field}
                      className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Is Date Field?
                    </span>
                  </label>
                )}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t dark:border-slate-700">
            <button
              type="button"
              onClick={() => navigate("/master-data/edit-input")}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || mutation.isPending}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting || mutation.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </MasterdataPageLayout>
  );
};

export default EditAppInputField;

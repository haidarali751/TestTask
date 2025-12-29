import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Input,
  Textarea,
  Button,
  Label,
} from "@/components/ui";
import { Loader2, Sparkles, Check, ChevronsUpDown } from "lucide-react";
import { useProjects } from "@/hooks";
import type {
  MaterialPriority,
  MaterialRequestWithRelations,
  MaterialUnit,
  Project,
} from "@/types";
import { cn } from "@/lib";

// Form values type
interface FormValues {
  material_name: string;
  quantity: number;
  unit: string;
  priority: string;
  project_id: string;
  notes: string;
}

interface MaterialRequestFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FormValues) => Promise<void>;
  editingRequest?: MaterialRequestWithRelations | null;
  isSubmitting?: boolean;
}

const unitOptions: { value: MaterialUnit; label: string }[] = [
  { value: "pieces", label: "Pieces" },
  { value: "kg", label: "Kilograms (kg)" },
  { value: "m", label: "Meters (m)" },
  { value: "sq_m", label: "Square Meters (m²)" },
  { value: "cubic_m", label: "Cubic Meters (m³)" },
  { value: "liters", label: "Liters (L)" },
  { value: "tons", label: "Tons" },
  { value: "bags", label: "Bags" },
  { value: "rolls", label: "Rolls" },
  { value: "sheets", label: "Sheets" },
];

const priorityOptions: {
  value: MaterialPriority;
  label: string;
  description: string;
}[] = [
  { value: "low", label: "Low", description: "Can wait" },
  { value: "medium", label: "Medium", description: "Normal priority" },
  { value: "high", label: "High", description: "Needed soon" },
  { value: "urgent", label: "Urgent", description: "Critical!" },
];

export function MaterialRequestForm({
  open,
  onOpenChange,
  onSubmit,
  editingRequest,
  isSubmitting = false,
}: MaterialRequestFormProps) {
  const { data: projects = [] } = useProjects();
  const [projectPopoverOpen, setProjectPopoverOpen] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,

    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      material_name: "",
      quantity: 1,
      unit: "pieces",
      priority: "medium",
      project_id: "",
      notes: "",
    },
  });

  const materialName = watch("material_name");
  const priority = watch("priority");
  const projectId = watch("project_id");

  // Reset form when dialog opens/closes or editing request changes
  useEffect(() => {
    if (open) {
      if (editingRequest) {
        reset({
          material_name: editingRequest.material_name,
          quantity: editingRequest.quantity,
          unit: editingRequest.unit,
          priority: editingRequest.priority,
          project_id: editingRequest.project_id || "",
          notes: editingRequest.notes || "",
        });
      } else {
        reset({
          material_name: "",
          quantity: 1,
          unit: "pieces",
          priority: "medium",
          project_id: "",
          notes: "",
        });
      }
    }
  }, [open, editingRequest, reset]);

  // Handle material name change for autocomplete
  const handleMaterialNameChange = (value: string) => {
    setValue("material_name", value);
  };

  const onFormSubmit = async (data: FormValues) => {
    await onSubmit(data);
    reset();
    onOpenChange(false);
  };

  const isEditing = !!editingRequest;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">
            {isEditing ? "Edit Material Request" : "New Material Request"}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {isEditing
              ? "Update the details of this material request."
              : "Fill in the details for your new material request."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
          {/* Material Name with Autocomplete */}
          <div className="space-y-2">
            <Label htmlFor="material_name" className="text-slate-200">
              Material Name
            </Label>
            <div className="relative">
              <Input
                id="material_name"
                placeholder="e.g., Portland Cement, Steel Rebar..."
                {...register("material_name", {
                  required: "Material name is required",
                  minLength: {
                    value: 2,
                    message: "Material name must be at least 2 characters",
                  },
                })}
                onChange={(e) => handleMaterialNameChange(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
              />
            </div>
            {errors.material_name && (
              <p className="text-sm text-red-400">
                {errors.material_name.message}
              </p>
            )}
          </div>

          {/* Quantity and Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity" className="text-slate-200">
                Quantity
              </Label>
              <Input
                id="quantity"
                type="number"
                min="0.01"
                step="0.01"
                {...register("quantity", {
                  required: "Quantity is required",
                  min: {
                    value: 0.01,
                    message: "Quantity must be greater than 0",
                  },
                  valueAsNumber: true,
                })}
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
              />
              {errors.quantity && (
                <p className="text-sm text-red-400">
                  {errors.quantity.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-slate-200">Unit</Label>
              <Controller
                name="unit"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white focus:ring-blue-500">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-800">
                      {unitOptions.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="text-slate-300 focus:bg-slate-800 focus:text-white"
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label className="text-slate-200">Priority</Label>
            <div className="grid grid-cols-4 gap-2">
              {priorityOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setValue("priority", option.value)}
                  className={cn(
                    "rounded-lg border p-3 text-left transition-all",
                    priority === option.value
                      ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500"
                      : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                  )}
                >
                  <div
                    className={cn(
                      "font-medium text-sm",
                      priority === option.value ? "text-blue-400" : "text-white"
                    )}
                  >
                    {option.label}
                  </div>
                  <div className="text-xs text-slate-500">
                    {option.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Project */}
          <div className="space-y-2">
            <Label className="text-slate-200">Project (Optional)</Label>
            <Popover
              open={projectPopoverOpen}
              onOpenChange={setProjectPopoverOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "w-full justify-between bg-slate-800 border-slate-700 text-white hover:bg-slate-700 hover:text-white",
                    !projectId && "text-slate-500"
                  )}
                >
                  {projectId
                    ? projects.find((p: Project) => p.id === projectId)?.name
                    : "Select project..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="p-0 bg-slate-900 border-slate-800"
                align="start"
              >
                <Command className="bg-transparent">
                  <CommandInput
                    placeholder="Search projects..."
                    className="text-white"
                  />
                  <CommandList>
                    <CommandEmpty className="text-slate-400 py-4 text-center text-sm">
                      No projects found.
                    </CommandEmpty>
                    <CommandGroup>
                      <CommandItem
                        value=""
                        onSelect={() => {
                          setValue("project_id", "");
                          setProjectPopoverOpen(false);
                        }}
                        className="text-slate-300 aria-selected:bg-slate-800 aria-selected:text-white cursor-pointer"
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            !projectId ? "opacity-100" : "opacity-0"
                          )}
                        />
                        No Project
                      </CommandItem>
                      {projects.map((project: Project) => (
                        <CommandItem
                          key={project.id}
                          value={project.name}
                          onSelect={() => {
                            setValue("project_id", project.id);
                            setProjectPopoverOpen(false);
                          }}
                          className="text-slate-300 aria-selected:bg-slate-800 aria-selected:text-white cursor-pointer"
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              projectId === project.id
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                          {project.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <p className="text-sm text-slate-500">
              Associate this request with a project
            </p>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-slate-200">
              Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes or specifications..."
              {...register("notes")}
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500 min-h-[80px]"
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : isEditing ? (
                "Update Request"
              ) : (
                "Create Request"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

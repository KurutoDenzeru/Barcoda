import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function ColorField({ label, value, onChange }: ColorFieldProps) {
  const inputId = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-hex`;

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-12 cursor-pointer rounded-lg border border-input bg-background p-1"
          aria-label={`${label} color picker`}
        />
        <Input
          id={inputId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="flex-1 font-mono text-sm"
        />
      </div>
    </div>
  );
}

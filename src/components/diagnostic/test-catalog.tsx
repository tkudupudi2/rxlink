"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X, Save } from "lucide-react";
import { COMMON_TESTS } from "@/components/onboarding/diagnostic-form";

interface TestCatalogProps {
  tests: string[];
  diagnosticId: string;
}

export function TestCatalog({ tests: initialTests, diagnosticId }: TestCatalogProps) {
  const router = useRouter();
  const [tests, setTests] = useState<string[]>(initialTests);
  const [newTest, setNewTest] = useState("");
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const addTest = (test: string) => {
    if (test && !tests.includes(test)) {
      setTests([...tests, test]);
      setHasChanges(true);
    }
    setNewTest("");
  };

  const removeTest = (test: string) => {
    setTests(tests.filter((t) => t !== test));
    setHasChanges(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/diagnostic/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diagnosticId, tests }),
      });

      if (res.ok) {
        setHasChanges(false);
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const availableToAdd = COMMON_TESTS.filter((t) => !tests.includes(t));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Test Catalog ({tests.length})
          </h2>
          <p className="text-sm text-gray-500">Manage which tests your center offers</p>
        </div>
        {hasChanges && (
          <Button
            onClick={save}
            disabled={saving}
            className="bg-[#0891B2] hover:bg-[#0E7490] text-white"
          >
            <Save className="w-4 h-4 mr-1" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Current Tests</p>
        <div className="flex flex-wrap gap-2">
          {tests.map((test) => (
            <span
              key={test}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[#0891B2]/10 border border-[#0891B2]/20 text-[#0891B2]"
            >
              {test}
              <button
                onClick={() => removeTest(test)}
                className="hover:text-red-500 ml-1"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {tests.length === 0 && (
            <p className="text-sm text-gray-400">No tests added yet.</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Add from common tests</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {availableToAdd.map((test) => (
            <button
              key={test}
              onClick={() => addTest(test)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:border-[#0891B2] hover:text-[#0891B2] transition-colors"
            >
              <Plus className="w-3 h-3 inline mr-1" />
              {test}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Add custom test..."
            value={newTest}
            onChange={(e) => setNewTest(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTest(newTest);
              }
            }}
            className="flex-1"
          />
          <Button
            variant="outline"
            onClick={() => addTest(newTest)}
            disabled={!newTest.trim()}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

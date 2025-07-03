import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ImportDialogProps {
  importType: "environmental-readings" | "harvest-batches" | "plant-observations" | "plant-entries" | "lighting-schedules";
  trigger: React.ReactNode;
}

interface ImportTemplate {
  name: string;
  description: string;
  headers: string[];
  sampleData: string[][];
  endpoint: string;
}

const importTemplates: Record<string, ImportTemplate> = {
  "environmental-readings": {
    name: "Environmental Readings",
    description: "Import temperature, humidity, CO2, and other environmental sensor data",
    headers: ["Grow ID", "Temperature (°C)", "Humidity (%)", "CO2 Level (ppm)", "Light Intensity (μmol/m²/s)", "pH", "Airflow (m³/h)", "Timestamp"],
    sampleData: [
      ["1", "24.5", "65.2", "1200", "800", "6.2", "450.0", "2024-07-03 09:00:00"],
      ["1", "25.1", "63.8", "1180", "850", "6.1", "460.0", "2024-07-03 12:00:00"],
      ["2", "23.8", "67.4", "1250", "780", "6.3", "440.0", "2024-07-03 15:00:00"],
    ],
    endpoint: "/api/environmental-readings/bulk-import"
  },
  "harvest-batches": {
    name: "Harvest Batches",
    description: "Import harvest batch data with yields and quality metrics",
    headers: ["Batch ID", "Strain", "Harvest Date", "Plant Count", "Wet Weight (g)", "Dry Weight (g)", "Usable Weight (g)", "Waste Weight (g)", "THC Content (%)", "CBD Content (%)", "Quality Grade", "Room", "Notes"],
    sampleData: [
      ["BATCH-001", "Purple Haze", "2024-07-01", "12", "4800.0", "1200.0", "1100.0", "100.0", "22.5", "0.8", "Premium", "Flower Room 1", "Excellent trichome development"],
      ["BATCH-002", "Blue Dream", "2024-07-02", "10", "4200.0", "1050.0", "980.0", "70.0", "24.1", "0.5", "Premium", "Flower Room 2", "Dense buds, good color"],
      ["BATCH-003", "OG Kush", "2024-07-03", "15", "5400.0", "1350.0", "1280.0", "70.0", "21.8", "1.2", "Standard", "Flower Room 1", "Some minor pest damage"],
    ],
    endpoint: "/api/harvest-batches/bulk-import"
  },
  "plant-observations": {
    name: "Plant Observations",
    description: "Import plant health observations and growth tracking data",
    headers: ["Grow ID", "Observation Date", "Health Status", "Height (cm)", "Growth Stage", "Leaf Condition", "Pest Issues", "Disease Signs", "Overall Health (1-10)", "Notes"],
    sampleData: [
      ["1", "2024-07-03", "Excellent", "45.2", "flowering", "Dark green, healthy", "None", "None", "9", "Rapid growth, strong stem development"],
      ["1", "2024-07-02", "Good", "42.8", "flowering", "Green with slight yellowing", "None", "None", "8", "Normal development for stage"],
      ["2", "2024-07-03", "Fair", "38.5", "vegetative", "Light green", "Spider mites detected", "None", "6", "Treatment applied for pest control"],
    ],
    endpoint: "/api/plant-observations/bulk-import"
  },
  "plant-entries": {
    name: "Plant Entries",
    description: "Import new plant registrations with METRC tags and details",
    headers: ["Batch ID", "Plant ID/METRC Tag", "Plant Position", "Strain", "Plant Type", "Facility", "Room", "Planted Date", "Expected Harvest Date", "Height (cm)", "Health Status", "Notes"],
    sampleData: [
      ["1", "1A4060300002EE1000000123", "Row 1, Slot 5", "Purple Haze", "Cannabis Hybrid", "Facility A", "Flower Room 1", "2024-06-01", "2024-08-15", "15.0", "Good", "Healthy seedling"],
      ["1", "1A4060300002EE1000000124", "Row 1, Slot 6", "Purple Haze", "Cannabis Hybrid", "Facility A", "Flower Room 1", "2024-06-01", "2024-08-15", "14.5", "Excellent", "Strong growth"],
      ["2", "1A4060300002EE1000000125", "Row 2, Slot 1", "Blue Dream", "Cannabis Sativa", "Facility A", "Flower Room 2", "2024-06-05", "2024-08-20", "16.2", "Good", "Normal development"],
    ],
    endpoint: "/api/harvest-plants/bulk-import"
  },
  "lighting-schedules": {
    name: "Lighting Schedules",
    description: "Import lighting automation schedules and configurations",
    headers: ["Grow ID", "Schedule Name", "Start Time", "End Time", "Intensity (%)", "Light Type", "Days Active", "Is Active", "Notes"],
    sampleData: [
      ["1", "Flowering Schedule", "06:00", "18:00", "100", "LED Full Spectrum", "Mon,Tue,Wed,Thu,Fri,Sat,Sun", "true", "12/12 light cycle for flowering"],
      ["2", "Vegetative Schedule", "06:00", "20:00", "80", "LED Full Spectrum", "Mon,Tue,Wed,Thu,Fri,Sat,Sun", "true", "14/10 light cycle for veg"],
      ["3", "Seedling Schedule", "08:00", "22:00", "60", "LED Blue/Red", "Mon,Tue,Wed,Thu,Fri,Sat,Sun", "true", "Gentle lighting for seedlings"],
    ],
    endpoint: "/api/lighting-schedules/bulk-import"
  }
};

export function ImportDialog({ importType, trigger }: ImportDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [validationResults, setValidationResults] = useState<any>(null);

  const template = importTemplates[importType];

  const downloadTemplate = () => {
    const csvContent = [
      template.headers.join(","),
      ...template.sampleData.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${template.name.toLowerCase().replace(/\s+/g, "-")}-template.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Template Downloaded",
      description: `${template.name} template has been downloaded`,
    });
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ["text/csv", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please select a CSV or Excel file",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 10MB",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      setValidationResults(null);
    }
  };

  const validateFile = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("importType", importType);

      const response = await fetch("/api/import/validate", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      setValidationResults(result);

      if (result.valid) {
        toast({
          title: "Validation Successful",
          description: `Found ${result.recordCount} valid records ready for import`,
        });
      } else {
        toast({
          title: "Validation Issues Found",
          description: `${result.errors.length} errors detected. Please review and fix.`,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Validation Failed",
        description: "Could not validate the file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const importMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile || !validationResults?.valid) return;

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("importType", importType);

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      try {
        const response = await fetch(template.endpoint, {
          method: "POST",
          body: formData,
        });

        clearInterval(progressInterval);
        setUploadProgress(100);

        if (!response.ok) {
          throw new Error("Import failed");
        }

        return await response.json();
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    },
    onSuccess: (data) => {
      toast({
        title: "Import Successful!",
        description: `Successfully imported ${data.importedCount} records`,
      });

      // Invalidate relevant queries to refresh data
      const queryKeys = {
        "environmental-readings": ["/api/environmental-readings"],
        "harvest-batches": ["/api/harvest-batches"],
        "plant-observations": ["/api/plant-observations"],
        "plant-entries": ["/api/harvest-plants"],
        "lighting-schedules": ["/api/lighting-schedules"]
      };

      queryClient.invalidateQueries({ queryKey: queryKeys[importType] });

      // Reset form
      setSelectedFile(null);
      setValidationResults(null);
      setUploadProgress(0);
    },
    onError: (error) => {
      toast({
        title: "Import Failed",
        description: error.message || "Could not import the data. Please try again.",
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const handleImport = () => {
    setIsUploading(true);
    setUploadProgress(0);
    importMutation.mutate();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            <Upload className="h-6 w-6 text-green-600" />
            Import {template.name}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">Upload Data</TabsTrigger>
            <TabsTrigger value="template">Download Template</TabsTrigger>
          </TabsList>

          <TabsContent value="template" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <FileSpreadsheet className="h-5 w-5" />
                  Template Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">{template.description}</p>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Required Columns:</Label>
                  <div className="flex flex-wrap gap-2">
                    {template.headers.map((header, index) => (
                      <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                        {header}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Sample Data Preview:</Label>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-xs">
                      <thead className="bg-gray-50">
                        <tr>
                          {template.headers.slice(0, 4).map((header, index) => (
                            <th key={index} className="px-2 py-1 text-left border-b">{header}</th>
                          ))}
                          <th className="px-2 py-1 text-left border-b">...</th>
                        </tr>
                      </thead>
                      <tbody>
                        {template.sampleData.slice(0, 3).map((row, rowIndex) => (
                          <tr key={rowIndex} className="border-b">
                            {row.slice(0, 4).map((cell, cellIndex) => (
                              <td key={cellIndex} className="px-2 py-1">{cell}</td>
                            ))}
                            <td className="px-2 py-1">...</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <Button onClick={downloadTemplate} className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upload" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-700">Upload File</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="file-upload" className="text-sm font-medium">
                    Select CSV or Excel File
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileSelect}
                    className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                  />
                  {selectedFile && (
                    <p className="text-sm text-gray-600">
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </p>
                  )}
                </div>

                {selectedFile && !validationResults && (
                  <Button
                    onClick={validateFile}
                    disabled={isUploading}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Validating...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Validate File
                      </>
                    )}
                  </Button>
                )}

                {validationResults && (
                  <Card className={validationResults.valid ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        {validationResults.valid ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        )}
                        <span className={`font-medium ${validationResults.valid ? "text-green-800" : "text-red-800"}`}>
                          {validationResults.valid ? "Validation Successful" : "Validation Failed"}
                        </span>
                      </div>

                      {validationResults.valid ? (
                        <p className="text-green-700 text-sm">
                          Found {validationResults.recordCount} valid records ready for import
                        </p>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-red-700 text-sm font-medium">Issues found:</p>
                          {validationResults.errors.slice(0, 5).map((error: string, index: number) => (
                            <p key={index} className="text-red-600 text-xs">• {error}</p>
                          ))}
                          {validationResults.errors.length > 5 && (
                            <p className="text-red-600 text-xs">... and {validationResults.errors.length - 5} more errors</p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {validationResults?.valid && (
                  <div className="space-y-4">
                    {uploadProgress > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Upload Progress</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={handleImport}
                      disabled={importMutation.isPending}
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {importMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Importing...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Import Data
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
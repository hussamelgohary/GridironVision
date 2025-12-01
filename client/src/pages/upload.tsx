import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  ArrowRight, 
  Video, 
  Sparkles, 
  Clock, 
  Users,
  Target,
  Activity,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { VideoUpload } from "@/components/video-upload";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { type MatchFormat } from "@shared/schema";

export default function Upload() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [matchDetails, setMatchDetails] = useState({
    title: "",
    homeTeam: "",
    awayTeam: "",
    format: "11v11" as MatchFormat,
    date: new Date().toISOString().split("T")[0],
  });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [step, setStep] = useState<"upload" | "details">("upload");

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      // send as multipart/form-data so server can keep the actual video file
      const fd = new FormData();
      fd.append("file", file, file.name);
      fd.append("title", matchDetails.title || `Match ${new Date().toLocaleDateString()}`);
      fd.append("homeTeam", matchDetails.homeTeam || "Home Team");
      fd.append("awayTeam", matchDetails.awayTeam || "Away Team");
      fd.append("format", matchDetails.format);
      fd.append("date", matchDetails.date);

      const res = await fetch("/api/matches/upload", {
        method: "POST",
        body: fd,
        credentials: "include",
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`${res.status}: ${text}`);
      }

      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      const isSim = data?.analysisSource === "simulated";
      toast({
        title: "Upload successful!",
        description: isSim
          ? "Analysis will run in simulated mode — results are not from a real ML pipeline."
          : "Your match is now being analyzed. This may take a few minutes.",
      });
      navigate(`/matches/${data.id}`);
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "Please try again or check your connection.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      setUploadProgress(i);
    }
    
    setStep("details");
  };

  const handleSubmit = () => {
    if (uploadedFile) {
      uploadMutation.mutate(uploadedFile);
    }
  };

  const features = [
    {
      icon: Users,
      title: "Player Detection",
      description: "AI identifies and tracks each player on the field",
    },
    {
      icon: Target,
      title: "Event Detection",
      description: "Goals, shots, passes, and tackles detected automatically",
    },
    {
      icon: Activity,
      title: "Performance Stats",
      description: "Individual player ratings and team statistics",
    },
    {
      icon: Sparkles,
      title: "Heatmaps",
      description: "Visual representation of player positioning",
    },
  ];

  return (
    <div className="space-y-8 p-6" data-testid="upload-page">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Upload Match
        </h1>
        <p className="text-muted-foreground">
          Upload your match video and let AI analyze every moment
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          {step === "upload" ? (
            <VideoUpload
              onUpload={handleFileUpload}
              isUploading={uploadProgress > 0 && uploadProgress < 100}
              uploadProgress={uploadProgress}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Video Ready
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 rounded-md bg-muted p-3">
                  <Video className="h-8 w-8 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{uploadedFile?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {((uploadedFile?.size || 0) / (1024 * 1024)).toFixed(1)} MB
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Match Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g., League Match vs Rivals"
                      value={matchDetails.title}
                      onChange={(e) =>
                        setMatchDetails({ ...matchDetails, title: e.target.value })
                      }
                      data-testid="input-match-title"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="homeTeam">Home Team</Label>
                      <Input
                        id="homeTeam"
                        placeholder="e.g., FC United"
                        value={matchDetails.homeTeam}
                        onChange={(e) =>
                          setMatchDetails({ ...matchDetails, homeTeam: e.target.value })
                        }
                        data-testid="input-home-team"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="awayTeam">Away Team</Label>
                      <Input
                        id="awayTeam"
                        placeholder="e.g., City FC"
                        value={matchDetails.awayTeam}
                        onChange={(e) =>
                          setMatchDetails({ ...matchDetails, awayTeam: e.target.value })
                        }
                        data-testid="input-away-team"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Match Format</Label>
                    <RadioGroup
                      value={matchDetails.format}
                      onValueChange={(value) =>
                        setMatchDetails({ ...matchDetails, format: value as MatchFormat })
                      }
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="11v11" id="format-11" data-testid="input-format-11v11" />
                        <Label htmlFor="format-11" className="font-normal cursor-pointer">
                          11v11 (Full Pitch)
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="5v5" id="format-5" data-testid="input-format-5v5" />
                        <Label htmlFor="format-5" className="font-normal cursor-pointer">
                          5v5 (Small Sided)
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Match Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={matchDetails.date}
                      onChange={(e) =>
                        setMatchDetails({ ...matchDetails, date: e.target.value })
                      }
                      data-testid="input-match-date"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setStep("upload");
                      setUploadedFile(null);
                      setUploadProgress(0);
                    }}
                    data-testid="button-change-video"
                  >
                    Change Video
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={uploadMutation.isPending}
                    className="flex-1"
                    data-testid="button-start-analysis"
                  >
                    {uploadMutation.isPending ? (
                      <>Processing...</>
                    ) : (
                      <>
                        Start Analysis
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Analysis Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Video analysis typically takes <strong>2-5 minutes</strong> depending on
                match length and video quality. You'll be notified when analysis is complete.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                What You'll Get
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-background">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{feature.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Video Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Supported formats: MP4, WebM, MOV, AVI
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Maximum file size: 500MB
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Minimum resolution: 720p recommended
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Clear view of the full pitch preferred
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

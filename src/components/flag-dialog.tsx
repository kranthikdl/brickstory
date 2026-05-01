"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MoreHorizontal, Flag, AlertTriangle } from "lucide-react";

interface FlagMenuProps {
  storyId: string;
  homeId: string;
  homeAddress: string;
}

export function FlagMenu({ storyId, homeId, homeAddress }: FlagMenuProps) {
  const [flagType, setFlagType] = useState<"inappropriate" | "trademark" | null>(null);
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  const flagMutation = useMutation({
    mutationFn: async (data: { flagType: string; description: string; homeId: string; homeAddress: string }) => {
      const res = await apiRequest("POST", `/api/stories/${storyId}/flags`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Flag submitted", description: "Thank you. BrickStory will review this entry." });
      setFlagType(null);
      setDescription("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to submit flag. Please try again.", variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!flagType) return;
    flagMutation.mutate({ flagType, description, homeId, homeAddress });
  };

  const confirmationText = flagType === "inappropriate"
    ? "By clicking OK you agree to notify BrickStory that this post is inappropriate."
    : "By clicking OK you agree to notify BrickStory that this post possibly violates a trademark issue.";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-40 hover:opacity-100 transition-opacity"
            data-testid={`button-flag-menu-${storyId}`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setFlagType("inappropriate")} className="text-sm" data-testid={`button-flag-inappropriate-${storyId}`}>
            <Flag className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
            Inappropriate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setFlagType("trademark")} className="text-sm" data-testid={`button-flag-trademark-${storyId}`}>
            <AlertTriangle className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
            Possible Trademark Issue
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={!!flagType} onOpenChange={(open) => { if (!open) { setFlagType(null); setDescription(""); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {flagType === "inappropriate" ? (
                <><Flag className="h-5 w-5 text-destructive" /> Flag as Inappropriate</>
              ) : (
                <><AlertTriangle className="h-5 w-5 text-amber-500" /> Possible Trademark Issue</>
              )}
            </DialogTitle>
            <DialogDescription className="text-sm pt-2">{confirmationText}</DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium mb-1.5 block">Description (optional)</label>
            <Textarea
              placeholder="Provide details about your concern..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
              data-testid="input-flag-description"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => { setFlagType(null); setDescription(""); }} data-testid="button-flag-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={flagMutation.isPending}
              variant={flagType === "inappropriate" ? "destructive" : "default"}
              data-testid="button-flag-ok"
            >
              {flagMutation.isPending ? "Submitting..." : "OK"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

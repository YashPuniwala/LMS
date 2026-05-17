import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/design-system/PageHeader";
import { PageShell } from "@/components/design-system/PageShell";
import { EmptyState } from "@/components/design-system/EmptyState";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import Course from "./course";
import {
  useLoadUserQuery,
  useUpdateUserMutation,
} from "@/features/api/authApi";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";

const Profile = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [avatarKey, setAvatarKey] = useState(Date.now());

  const { data: userData, isLoading, refetch } = useLoadUserQuery();
  const [updateUser, { isLoading: updateUserIsLoading }] = useUpdateUserMutation();

  useEffect(() => {
    if (userData) setName(userData.name || "");
  }, [userData]);

  const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const updateUserHandler = async () => {
    try {
      const formData = new FormData();
      formData.append("name", name);
      if (profilePhoto) formData.append("profilePhoto", profilePhoto);
      await updateUser(formData).unwrap();
      toast.success("Profile updated successfully");
      setAvatarKey(Date.now());
      setPreviewImage(null);
      setProfilePhoto(null);
      await refetch();
    } catch {
      toast.error("Failed to update profile.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageShell className="py-10 md:py-14">
      <PageHeader
        title="Profile"
        description="Manage your account and view enrolled courses."
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-6 text-center lg:items-start lg:text-left">
          <Avatar key={avatarKey} className="h-28 w-28 ring-2 ring-border">
            <AvatarImage src={userData?.photoUrl} alt={userData?.name} className="object-cover" />
            <AvatarFallback className="bg-primary/10 text-2xl text-primary">
              {userData?.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <h2 className="mt-4 font-display text-xl font-semibold">{userData?.name}</h2>
          <p className="text-sm text-muted-foreground">{userData?.email}</p>
          <p className="mt-1 text-xs capitalize text-muted-foreground">{userData?.role}</p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="mt-6 w-full lg:w-auto">
                Edit profile
              </Button>
            </DialogTrigger>
            <DialogContent className="border-border bg-card sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Edit profile</DialogTitle>
                <DialogDescription>Update your name and profile photo.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="photo">Profile photo</Label>
                  <Input id="photo" type="file" accept="image/*" onChange={onChangeHandler} />
                  {previewImage && (
                    <img src={previewImage} alt="Preview" className="mt-2 h-20 w-20 rounded-full object-cover ring-2 ring-border" />
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button onClick={updateUserHandler} disabled={updateUserIsLoading} className="w-full sm:w-auto">
                  {updateUserIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save changes"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {[
            { label: "Full name", value: userData?.name },
            { label: "Email", value: userData?.email },
            {
              label: "Account type",
              value: userData?.role
                ? userData.role.charAt(0).toUpperCase() + userData.role.slice(1)
                : "User",
            },
          ].map((field) => (
            <div key={field.label} className="rounded-xl border border-border bg-card/50 px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {field.label}
              </p>
              <p className="mt-1 font-medium text-foreground">{field.value || "—"}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="mt-16 border-t border-border pt-12">
        <h2 className="font-display text-xl font-semibold">Enrolled courses</h2>
        {userData?.enrolledCourses?.length === 0 ? (
          <EmptyState
            className="mt-8"
            icon={BookOpen}
            title="No enrollments yet"
            description="Browse the catalog and enroll in your first course."
            actionLabel="Explore courses"
            onAction={() => navigate("/course/search")}
          />
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {userData?.enrolledCourses?.map((course) => (
              <Course course={course} key={course._id} />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
};

export default Profile;

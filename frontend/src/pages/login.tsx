import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2, Mail, Lock, User, Sparkles } from "lucide-react";
import { Login, Register } from "@/types/types";
import { useEffect, useState } from "react";
import { useLoginMutation, useRegisterMutation } from "@/features/api/authApi";
import { toast } from "sonner";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useNavigate, useSearchParams } from "react-router-dom";

const iconInputClass = "h-11 pl-10";

const LoginComponent = () => {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<"login" | "signup">(
    tabParam === "signup" ? "signup" : "login"
  );

  useEffect(() => {
    if (tabParam === "signup") setActiveTab("signup");
    if (tabParam === "login") setActiveTab("login");
  }, [tabParam]);

  const [signupInput, setSignupInput] = useState<Register>({
    name: "",
    email: "",
    password: "",
  });

  const [loginInput, setLoginInput] = useState<Login>({
    email: "",
    password: "",
  });

  const [
    registerUser,
    {
      data: registerData,
      error: registerError,
      isLoading: registerIsLoading,
      isSuccess: registerIsSuccess,
    },
  ] = useRegisterMutation();
  const [
    loginUser,
    {
      data: loginData,
      error: loginError,
      isLoading: loginIsLoading,
      isSuccess: loginIsSuccess,
    },
  ] = useLoginMutation();

  const navigate = useNavigate();

  useEffect(() => {
    if (registerIsSuccess && registerData) {
      toast.success(registerData.message || "Registered Successfully");
      setActiveTab("login");
      setLoginInput((prev) => ({ ...prev, email: signupInput.email }));
      setSignupInput({ name: "", email: "", password: "" });
    }

    if (registerError) {
      const errorData = (registerError as FetchBaseQueryError)?.data as {
        message?: string;
      };
      toast.error(errorData?.message || "Registration Failed");
    }

    if (loginError) {
      const errorData = (loginError as FetchBaseQueryError)?.data as {
        message?: string;
      };
      toast.error(errorData?.message || "Login Failed");
    }

    if (loginIsSuccess && loginData) {
      toast.success(loginData.message || "LoggedIn Successfully");
      navigate("/");
    }
  }, [
    loginIsLoading,
    registerIsLoading,
    loginData,
    registerData,
    loginError,
    registerError,
    loginIsSuccess,
    registerIsSuccess,
    signupInput.email,
    navigate,
  ]);

  const changeInputHandler = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "signup" | "login"
  ) => {
    const { name, value } = e.target;
    if (type === "signup") {
      setSignupInput((prev) => ({ ...prev, [name]: value }));
    } else {
      setLoginInput((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleRegistration = async (type: "signup" | "login") => {
    if (type === "signup") {
      try {
        await registerUser(signupInput).unwrap();
      } catch (error) {
        console.error("Signup Error:", error);
      }
    } else if (type === "login") {
      try {
        await loginUser(loginInput).unwrap();
      } catch (error) {
        console.error("Login Error:", error);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 mesh-bg">
      <div className="w-full max-w-md">
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as "login" | "signup")}
        >
          <TabsList className="mb-6 grid w-full grid-cols-2 gap-1 rounded-xl border border-border bg-muted/50 p-1">
            <TabsTrigger
              value="signup"
              className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Sign up
            </TabsTrigger>
            <TabsTrigger
              value="login"
              className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Mail className="mr-2 h-4 w-4" />
              Log in
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signup">
            <Card className="glass-strong rounded-2xl border-0 shadow-medium">
              <CardHeader>
                <CardTitle className="font-display text-2xl">Create your account</CardTitle>
                <CardDescription>Join and start learning today.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field icon={User} label="Full name" id="name">
                  <Input
                    type="text"
                    name="name"
                    id="name"
                    placeholder="John Doe"
                    value={signupInput.name}
                    onChange={(e) => changeInputHandler(e, "signup")}
                    required
                    className={iconInputClass}
                  />
                </Field>
                <Field icon={Mail} label="Email" id="signup-email">
                  <Input
                    type="email"
                    name="email"
                    id="signup-email"
                    placeholder="john@example.com"
                    value={signupInput.email}
                    onChange={(e) => changeInputHandler(e, "signup")}
                    required
                    className={iconInputClass}
                  />
                </Field>
                <Field icon={Lock} label="Password" id="signup-password">
                  <Input
                    type="password"
                    name="password"
                    id="signup-password"
                    placeholder="••••••••"
                    value={signupInput.password}
                    onChange={(e) => changeInputHandler(e, "signup")}
                    required
                    className={iconInputClass}
                  />
                </Field>
              </CardContent>
              <CardFooter>
                <Button
                  disabled={registerIsLoading}
                  onClick={() => handleRegistration("signup")}
                  className="w-full rounded-full py-6 btn-glow"
                >
                  {registerIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Get started
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="login">
            <Card className="glass-strong rounded-2xl border-0 shadow-medium">
              <CardHeader>
                <CardTitle className="font-display text-2xl">Welcome back</CardTitle>
                <CardDescription>Sign in to continue your journey.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Field icon={Mail} label="Email" id="login-email">
                  <Input
                    type="email"
                    name="email"
                    id="login-email"
                    placeholder="john@example.com"
                    value={loginInput.email}
                    onChange={(e) => changeInputHandler(e, "login")}
                    required
                    className={iconInputClass}
                  />
                </Field>
                <Field icon={Lock} label="Password" id="login-password">
                  <Input
                    type="password"
                    name="password"
                    id="login-password"
                    placeholder="••••••••"
                    value={loginInput.password}
                    onChange={(e) => changeInputHandler(e, "login")}
                    required
                    className={iconInputClass}
                  />
                </Field>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button
                  disabled={loginIsLoading}
                  onClick={() => handleRegistration("login")}
                  className="w-full rounded-full py-6 btn-glow"
                >
                  {loginIsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("signup")}
                    className="font-medium text-primary hover:underline"
                  >
                    Sign up
                  </button>
                </p>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

function Field({
  icon: Icon,
  label,
  id,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
    </div>
  );
}

export default LoginComponent;

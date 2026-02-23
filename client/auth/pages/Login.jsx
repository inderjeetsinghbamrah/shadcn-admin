import {SignIn} from '@clerk/clerk-react';
import {Separator} from '@/components/ui/separator.jsx';
import {ThemeToggle} from '@/admin/admin-components/theme-toggle.jsx';

export default function Login() {
    return (
        <div className="min-h-screen w-full bg-background relative">
            {/* TOP BAR */}
            <header className="absolute top-0 left-0 w-full z-10">
                <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <span className="text-lg font-semibold tracking-tight">
            EDUOBAL
          </span>
                    <ThemeToggle />
                </div>
            </header>

            <div className="min-h-screen flex">
                {/* LEFT SIDE */}
                <div className="hidden lg:flex w-1/2 items-center justify-center px-20
          bg-gradient-to-br from-primary/15 via-background to-background">
                    <div className="max-w-lg">
                        <h1 className="text-5xl font-bold tracking-tight leading-tight">
                            Manage Education,
                            <br />
                            <span className="text-primary">the Smart Way</span>
                        </h1>

                        <p className="mt-6 text-base text-muted-foreground leading-relaxed">
                            EDUOBAL helps institutes manage learning delivery,
                            assessments, outcomes, and academic operations —
                            securely and at scale.
                        </p>

                        <Separator className="my-8" />

                        <ul className="space-y-4 text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <span className="text-primary">✔</span>
                                Outcome-based education framework
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary">✔</span>
                                Institute-level access control
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary">✔</span>
                                Secure role-based dashboards
                            </li>
                            <li className="flex gap-2">
                                <span className="text-primary">✔</span>
                                Built for performance & scalability
                            </li>
                        </ul>
                    </div>
                </div>

                {/* RIGHT SIDE - CLERK */}
                <div className="flex flex-1 items-center justify-center px-6">
                    <SignIn
                        routing="path"
                        path="/login"
                        redirectUrl="/admin"
                        appearance={{
                            elements: {
                                root: "w-full max-w-md",
                                card:
                                    "shadow-lg border bg-card/80 backdrop-blur rounded-lg",
                                headerTitle:
                                    "text-2xl font-semibold text-foreground",
                                headerSubtitle:
                                    "text-sm text-muted-foreground",
                                formButtonPrimary:
                                    "bg-primary hover:bg-primary/90 text-primary-foreground",
                                footerAction:{display: "none"},
                            },
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

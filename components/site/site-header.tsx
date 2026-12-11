import { LayoutDashboard, LibraryBig, LogOut, Sparkles, UserRound } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { Avatar } from "@/components/ui/avatar";
import { LinkButton } from "@/components/ui/button";
import {
  Menu,
  MenuDivider,
  MenuItem,
  MenuItemButton,
} from "@/components/ui/menu";
import { NavDrawer } from "@/components/ui/nav-drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { getCurrentUser } from "@/lib/profile";
import { avatarUrl } from "@/lib/profile-urls";
import { Logo, Wordmark } from "./logo";
import { MainNav, MainNavFallback } from "./main-nav";
import { BECOME_A_FRACTAL, navLinks } from "./nav-links";
import { NotificationsArea } from "./notifications-area";

// The parts of the header that depend on who's signed in. They read the
// session on the server, inside <Suspense>, so the right buttons show on first load.
async function UserActions() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <LinkButton href="/signup" variant="filled" className="max-sm:hidden">
          Join free
        </LinkButton>
        <LinkButton href="/login" variant="text" className="max-sm:px-2">
          Sign in
        </LinkButton>
      </>
    );
  }
  const name = user.profile?.display_name || user.email || "Your account";
  return (
    <>
      <LinkButton href="/subscribe" variant="filled" icon={<Sparkles size={18} />} className="max-sm:hidden xl:hidden">
        {BECOME_A_FRACTAL}
      </LinkButton>
      <NotificationsArea />
      <Menu
        label="Account menu"
        trigger={
          <Avatar
            src={
              user.profile?.avatar_path
                ? avatarUrl(user.profile.avatar_path)
                : null
            }
            name={name}
            size={32}
          />
        }
        triggerClassName="size-10"
      >
        <p className="truncate px-3 pb-2 type-body-small text-on-surface-variant">
          {name}
        </p>
        <MenuItem href="/my-library" icon={<LibraryBig size={20} />}>
          My Library
        </MenuItem>
        <MenuItem href="/account" icon={<UserRound size={20} />}>
          Account
        </MenuItem>
        {user.isAdmin && (
          <MenuItem href="/admin" icon={<LayoutDashboard size={20} />}>
            Admin
          </MenuItem>
        )}
        <MenuDivider />
        <form action={signOut}>
          <MenuItemButton type="submit" icon={<LogOut size={20} />}>
            Sign out
          </MenuItemButton>
        </form>
      </Menu>
    </>
  );
}

// Shown at the bottom of the mobile drawer.
async function DrawerFooter() {
  const user = await getCurrentUser();
  return user ? (
    <LinkButton href="/subscribe" variant="filled" icon={<Sparkles size={18} />} className="w-full">
      {BECOME_A_FRACTAL}
    </LinkButton>
  ) : (
    <LinkButton href="/signup" variant="filled" className="w-full">
      Join free
    </LinkButton>
  );
}

// On wide screens the top-bar link replaces the "Become a Fractal" button.
// The links say "Become a Fractal" instead of "Subscribe" once someone is
// signed in, so they wait for the session like the buttons do.
async function SignedInMainNav() {
  const user = await getCurrentUser();
  return <MainNav links={navLinks(!!user)} />;
}

async function SignedInDrawer() {
  const user = await getCurrentUser();
  return (
    <NavDrawer
      title="Fractals of Iris"
      links={navLinks(!!user)}
      footer={
        <Suspense fallback={null}>
          <DrawerFooter />
        </Suspense>
      }
    />
  );
}

export function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <TopAppBar
        leading={
          <>
            <div className="xl:hidden">
              {/* The drawer and nav read the current address, so they stream in. */}
              <Suspense
                fallback={
                  <span className="inline-block size-10" aria-hidden="true" />
                }
              >
                <SignedInDrawer />
              </Suspense>
            </div>
            <Link
              href="/"
              className="flex min-w-0 items-center gap-2 rounded-full pr-1"
            >
              <Logo />
              <Wordmark />
            </Link>
          </>
        }
        nav={
          <Suspense fallback={<MainNavFallback />}>
            <SignedInMainNav />
          </Suspense>
        }
        actions={
          <>
            <ThemeToggle />
            <Suspense
              fallback={
                <span className="inline-block size-10" aria-hidden="true" />
              }
            >
              <UserActions />
            </Suspense>
          </>
        }
      />
    </>
  );
}

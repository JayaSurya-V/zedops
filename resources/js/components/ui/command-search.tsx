import * as React from "react";
import {
  Building2,
  Calendar,
  CreditCard,
  FolderKanban,
  HardHat,
  Laptop,
  LayoutDashboard,
  Search,
  Settings,
  Truck,
  Users,
  FileText,
  User,
} from "lucide-react";
import { Link } from "@inertiajs/react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Button } from "./button";

export function CommandSearch() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleLinkClick = () => {
    setOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-9 p-0 xl:h-10 xl:w-60 xl:justify-start xl:px-3 xl:py-2 hover:bg-white hover:text-primary text-primary"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4 xl:mr-2" />
        <span className="hidden xl:inline-flex">Search...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-2 hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 xl:flex">
          <span className="text-xs text-primary">⌘k</span>
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick Links">
            <Link href="/home" onClick={handleLinkClick}>
              <CommandItem>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </CommandItem>
            </Link>
            <Link href="/project-management/all-projects" onClick={handleLinkClick}>
              <CommandItem>
                <FolderKanban className="mr-2 h-4 w-4" />
                <span>Projects</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
            </Link>
            <Link href="/people-management/directory-list/users" onClick={handleLinkClick}>
              <CommandItem>
                <Users className="mr-2 h-4 w-4" />
                <span>Directory</span>
                <CommandShortcut>⌘T</CommandShortcut>
              </CommandItem>
            </Link>
            <Link href="/document" onClick={handleLinkClick}>
              <CommandItem>
                <FileText className="mr-2 h-4 w-4" />
                <span>Documents</span>
                <CommandShortcut>⌘E</CommandShortcut>
              </CommandItem>
            </Link>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Tools">
            <Link href="/calendar" onClick={handleLinkClick}>
              <CommandItem>
                <Calendar className="mr-2 h-4 w-4" />
                <span>Calendar</span>
              </CommandItem>
            </Link>
            <Link href="/resources" onClick={handleLinkClick}>
              <CommandItem>
                <Laptop className="mr-2 h-4 w-4" />
                <span>Resources</span>
              </CommandItem>
            </Link>
            <Link href="/billing" onClick={handleLinkClick}>
              <CommandItem>
                <CreditCard className="mr-2 h-4 w-4" />
                <span>Billing</span>
              </CommandItem>
            </Link>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <Link href="/settings/profile" onClick={handleLinkClick}>
              <CommandItem>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
                <CommandShortcut>⌘U</CommandShortcut>
              </CommandItem>
            </Link>
            <Link href="/settings" onClick={handleLinkClick}>
              <CommandItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
                <CommandShortcut>⌘S</CommandShortcut>
              </CommandItem>
            </Link>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
} 
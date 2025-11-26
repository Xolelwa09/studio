import Link from 'next/link';
import { BotMessageSquare } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BotMessageSquare className="h-6 w-6 text-primary" />
          <span className="font-bold sm:inline-block">SentiFlow</span>
        </Link>
        <nav className="flex items-center space-x-6 text-sm font-medium">
          {/* Future navigation links can go here */}
        </nav>
      </div>
    </header>
  );
}

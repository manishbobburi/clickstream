import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import Logo from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';

export function PageNotFound() {
  return (
    <div className="flex min-h-svh flex-col gap-4 p-6 md:p-10">
      <div className="flex justify-start">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <Logo />
          ClickStream
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <Empty className="max-w-md flex-none">
          <EmptyHeader>
            <EmptyTitle>Page Not Found</EmptyTitle>
            <EmptyDescription>
              The page you&apos;re looking for doesn&apos;t exist.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <Button variant="outline" nativeButton={false} render={<Link to="/" />}>
              <ArrowLeft />
              Back
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    </div>
  );
}

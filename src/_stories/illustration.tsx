import { Lightbulb } from '../icons';

/** Illustration neutre des stories, à la place d'une mascotte de marque. */
export function StoryIllustration({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="mx-auto flex aspect-square w-full max-w-44 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Lightbulb className="size-1/2" weight="duotone" />
      </div>
    </div>
  );
}

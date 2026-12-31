import { ScreenHeader } from './ScreenHeader';

export function StorageBlocked({ title }: { title: string }) {
  return (
    <ScreenHeader title={title}>
      <p>This browser is blocking storage, so nothing can be saved here. Try a normal window instead of a private one. Stories and Help still work.</p>
    </ScreenHeader>
  );
}

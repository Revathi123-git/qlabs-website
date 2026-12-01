type ShareDetails = {
  title: string;
  text: string;
  path: string;
};

export async function sharePage({
  title,
  text,
  path,
}: ShareDetails) {
  const url = `${window.location.origin}${path}`;

  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    alert('Link copied! You can now share it with others.');
  } catch {
    window.prompt('Copy this link to share:', url);
  }
}
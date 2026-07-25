export default function LoadingSpinner({ fullScreen = false }) {
  const spinner = (
    <div className="flex justify-center items-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex justify-center items-center z-50">
        {spinner}
      </div>
    );
  }

  return <div className="py-8">{spinner}</div>;
}

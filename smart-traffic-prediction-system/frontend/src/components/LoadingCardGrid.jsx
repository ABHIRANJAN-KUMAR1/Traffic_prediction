const LoadingCardGrid = () => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: 4 }).map((_, idx) => (
      <div key={idx} className="glass p-4">
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-8 w-16" />
      </div>
    ))}
  </div>
);

export default LoadingCardGrid;

const Loader = ({ size = 'medium' }) => (
    <div className={`loader ${size === 'small' ? 'h-6 w-6' : 'h-8 w-8'}`}>
      <div className="animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );

export default Loader;

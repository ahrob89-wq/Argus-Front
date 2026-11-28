export default function ArgusMark({ size = 22, className = '' }) {
  return (
    <svg
      className={`argus-mark-art ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21 9.5C21 8.2 20.2 6.8 19 6C17.2 4.8 15 4.5 13 5C11.5 3.5 9.2 2.5 7 2.8C5.2 3 3.8 4.2 3.2 5.8C2.8 7 2.9 8.3 3.5 9.4L1.8 11.2C1.4 11.6 1.5 12.3 2 12.6L6.5 15C7.8 17.5 10.2 19.5 13 20C17.4 20 21 16.4 21 12V9.5ZM14.8 8.2C15.5 8.2 16 8.7 16 9.4C16 10.1 15.5 10.6 14.8 10.6C14.1 10.6 13.6 10.1 13.6 9.4C13.6 8.7 14.1 8.2 14.8 8.2Z"
      />
    </svg>
  );
}

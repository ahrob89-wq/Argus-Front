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
      {/*
        Raven silhouette:
        - Proud head tilted forward with sharp beak pointing right
        - Puffed chest
        - Folded wings layered behind body
        - Fanned tail feathers at bottom-left
        - Talons gripping at base
      */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="
          M15.5 2.5
          C14.6 2.2 13.5 2.4 12.8 3
          C12.2 3.5 11.9 4.2 12 5
          C11.2 4.8 10.2 5 9.5 5.6
          C8.6 6.3 8.3 7.4 8.6 8.4
          C7.4 8.1 6.1 8.6 5.4 9.6
          C4.7 10.6 4.8 12 5.5 12.9
          C5 13.5 4.8 14.4 5 15.3
          C5.3 16.4 6.3 17.2 7.4 17.3
          L6.8 18.6
          C6.6 19 6.7 19.5 7.1 19.7
          C7.4 19.9 7.8 19.8 8 19.5
          L8.5 18.6
          C9.3 19.2 10.3 19.4 11.3 19.1
          L11.1 20.1
          C11 20.5 11.3 20.9 11.7 21
          C12.1 21.1 12.5 20.8 12.6 20.4
          L12.9 19.1
          C13.6 19.1 14.3 18.8 14.8 18.3
          C15.5 17.6 15.8 16.5 15.5 15.5
          C16.5 15.5 17.5 14.9 18 14
          C18.5 13.1 18.5 12 18 11.1
          C19 10.9 19.9 10.1 20.2 9.1
          C20.6 7.9 20.1 6.5 19.1 5.8
          L18 5.1
          C17.3 3.7 16.4 2.8 15.5 2.5Z
          M14.5 6.5
          C14.9 6.5 15.2 6.8 15.2 7.2
          C15.2 7.6 14.9 7.9 14.5 7.9
          C14.1 7.9 13.8 7.6 13.8 7.2
          C13.8 6.8 14.1 6.5 14.5 6.5Z
        "
      />
    </svg>
  );
}


import React from 'react';

const AdminIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24" 
    strokeWidth={1.5} 
    stroke="currentColor" 
    {...props}
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M9.594 3.94c.09-.542.56-1.007 1.11-1.226.554-.225 1.151-.242 1.709-.045.562.199 1.044.57 1.343 1.054.298.483.448 1.037.448 1.622s-.15 1.14-.448 1.622c-.299.484-.781.855-1.343 1.054-.558.197-1.155.18-1.709-.045-.55-.219-1.02-.684-1.11-1.226a4.502 4.502 0 010-3.244zM5.634 10.025a4.5 4.5 0 016.364 0m8.106 8.106a4.5 4.5 0 01-6.364 0m6.364 0a4.5 4.5 0 01-6.364 0m-8.106-8.106a4.5 4.5 0 010-6.364m0 6.364a4.5 4.5 0 01-6.364 0m1.396 9.544a4.5 4.5 0 016.364 0m-6.364 0a4.5 4.5 0 010-6.364m6.364 6.364a4.5 4.5 0 010-6.364" 
    />
  </svg>
);

export default AdminIcon;
import React from 'react';

export default function Skeleton({ type = 'text', count = 1, className = '' }) {
  const elements = Array.from({ length: count });

  if (type === 'card') {
    return (
      <>
        {elements.map((_, i) => (
          <div key={i} className={`card animate-pulse ${className}`}>
            <div className="h-4 bg-border rounded-full w-1/3 mb-4"></div>
            <div className="h-8 bg-border rounded-lg w-1/2 mb-2"></div>
            <div className="h-3 bg-border rounded-full w-1/4"></div>
          </div>
        ))}
      </>
    );
  }

  if (type === 'table') {
    return (
      <div className={`table-container ${className}`}>
        <table className="table">
          <thead>
            <tr>
              {Array.from({ length: 5 }).map((_, i) => (
                <th key={i}><div className="h-4 bg-border rounded-full w-20 animate-pulse"></div></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {elements.map((_, i) => (
              <tr key={i}>
                {Array.from({ length: 5 }).map((_, j) => (
                  <td key={j}><div className={`h-4 bg-border rounded-full animate-pulse ${j === 0 ? 'w-32' : 'w-20'}`}></div></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <>
      {elements.map((_, i) => (
        <div key={i} className={`h-4 bg-border rounded-full animate-pulse ${className}`}></div>
      ))}
    </>
  );
}

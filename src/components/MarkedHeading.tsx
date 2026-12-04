import React from 'react';
import { parseMarkedText } from '../utils/storeLogic';

interface MarkedHeadingProps {
  text: string;
  italicClassName?: string;
}

export const MarkedHeading: React.FC<MarkedHeadingProps> = ({
  text,
  italicClassName = 'font-editorial-italic font-normal',
}) => {
  const segments = parseMarkedText(text);
  return (
    <>
      {segments.map((seg, i) =>
        seg.italic ? (
          <span key={i} className={italicClassName}>
            {seg.text}
          </span>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};

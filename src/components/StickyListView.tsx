import React from 'react';
import { Sticky } from '../types';
import { StickyThumbnail } from './StickyThumbnail';

interface StickyListViewProps {
  stickies: Sticky[];
  onStickyClick: (sticky: Sticky) => void;
}

export const StickyListView: React.FC<StickyListViewProps> = ({ stickies, onStickyClick }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {stickies.map((sticky) => (
        <StickyThumbnail key={sticky.id} sticky={sticky} onClick={() => onStickyClick(sticky)} />
      ))}
    </div>
  );
};


import React from 'react';
import type { Alumnus } from '~/types/university';
import {
  TooltipProvider,
} from "~/components/ui/tooltip";
import AlumnusItem from './AlumnusItem';

interface Props {
  alumni: Alumnus[];
}

const FamousAlumni: React.FC<Props> = ({ alumni }) => {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative">
        <div className="flex space-x-4 overflow-x-auto pb-4">
          {alumni.map((person, index) => (
            <AlumnusItem key={index} person={person} />
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
};

export default FamousAlumni;

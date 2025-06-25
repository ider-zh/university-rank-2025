
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar';
import { Globe, Link, Calendar } from 'lucide-react';

import * as OpenCC from 'opencc-js';

const converter = OpenCC.Converter({ from: 'hk', to: 'cn' });
interface Props {
  logo: string;
  name: string;
  rank: number;
  links: { url: string; title: string }[];
  establishedYear?: number;
}

const UniversityHeader: React.FC<Props> = ({ logo, name, rank, links, establishedYear }) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-card p-4 rounded-lg shadow-md">
      <div className="flex items-center gap-6">
        <Avatar className="w-16 h-16 border-1 border-primary">
          <AvatarImage src={"https://seahz.iwuzhen.top:10444/buckets/univ-rank" + logo} alt={name} />
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold text-primary font-serif">{converter(name)}</h1>
          {/* {establishedYear && (
            <p className="text-sm text-muted-foreground mt-1 flex items-center justify-center sm:justify-start">
              <Calendar className="mr-1.5 h-4 w-4" />
              Established in {establishedYear}
            </p>
          )} */}

        </div>
      </div>

      {/* <div className="flex flex-col mt-max ml-max">
        <div className="flex gap-4 mt-2 justify-center sm:justify-start">
          <a href={links.official} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
            <Globe className="mr-1.5 h-4 w-4" /> Website
          </a>
          <a href={links.wikipedia} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
            <Link className="mr-1.5 h-4 w-4" /> Wikipedia
          </a>
        </div>
      </div> */}


      {/* <div className="flex flex-col items-center justify-center bg-gradient-to-br from-primary to-blue-600 text-primary-foreground p-4 rounded-2xl w-36 h-36 flex-shrink-0 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 transform hover:-translate-y-1">
        <p className="text-sm font-medium opacity-80 tracking-wider">GLOBAL RANK</p>
        <p className="text-6xl font-black drop-shadow-lg">#{rank}</p>
      </div> */}

      <div className="flex flex-col sm:flex-row items-center gap-4">

        <div className="text-[9px] mt-auto mr-auto bottom-0 left-0 flex flex-col gap-2 sm:flex-row p-2">
          {
            links.map(item =>
              <a href={item.url} key={item.title} target="_blank" rel="noopener noreferrer" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                {item.title === "website" ? <Globe className="mr-1.5 h-3 w-3" /> : <Link className="mr-1.5 h-3 w-3" />} {item.title}
              </a>
            )
          }
          {/* <a href={links.official} target="_blank" rel="noopener noreferrer" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
            <Globe className="mr-1.5 h-3 w-3" /> Website
          </a>
          <a href={links.wikipedia} target="_blank" rel="noopener noreferrer" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
            <Link className="mr-1.5 h-3 w-3" /> Wikipedia
          </a> */}
        </div>

        <div className="w-20 h-20 flex flex-col items-center justify-center bg-gradient-to-br from-primary to-blue-300 text-primary-foreground p-4 rounded-2xl flex-shrink-0 shadow-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 transform hover:-translate-y-1">
          <p className="text-[4px] font-medium opacity-80 tracking-wider">GLOBAL RANK</p>
          <p className="text-2xl font-black drop-shadow-lg">#{rank}</p>
        </div>
      </div>
    </div>
  );
};

export default UniversityHeader;

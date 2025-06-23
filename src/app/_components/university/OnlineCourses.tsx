
import React from 'react';
import type { OnlineCourse } from '~/types/university';
import { Youtube } from 'lucide-react';
import BilibiliIcon from '~/app/_components/icons/BilibiliIcon';

interface Props {
  courses: OnlineCourse[];
}

const CourseIcons = {
  youtube: <Youtube className="w-5 h-5 text-red-600 flex-shrink-0" />,
  bilibili: <BilibiliIcon className="w-5 h-5 text-blue-500 flex-shrink-0" />,
};

const getEmbedUrl = (course: OnlineCourse) => {
  switch (course.source) {
    case 'youtube':
      return `https://www.youtube.com/embed/${course.videoId}`;
    case 'bilibili':
      return `https://player.bilibili.com/player.html?bvid=${course.videoId}&autoplay=0`;
    default:
      return '';
  }
};


const OnlineCourses: React.FC<Props> = ({ courses }) => {
  return (
    <div className="flex gap-6 overflow-x-auto pb-4">
      {courses.map((course, index) => (
        <div key={index} className="flex-shrink-0 w-80">
          <div className="aspect-video overflow-hidden rounded-lg bg-black">
            <iframe
              width="100%"
              height="100%"
              src={getEmbedUrl(course)}
              title={course.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              sandbox="allow-forms allow-presentation allow-same-origin allow-scripts"
            ></iframe>
          </div>
          <div className="mt-2 flex items-center gap-2">
            {CourseIcons[course.source]}
            <p className="text-sm font-medium truncate">{course.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OnlineCourses;

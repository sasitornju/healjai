import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { GiveGrowProject } from '../data/kindnessData';
import { MonthIconSvg } from './Illustrations';

interface GiveGrowCalendarProps {
  projects: GiveGrowProject[];
  onSelectProject: (project: GiveGrowProject) => void;
}

type FilterMode = 'all' | 'active';

const ProjectCardHeaderMedia: React.FC<{ project: GiveGrowProject }> = ({ project }) => {
  const [imgError, setImgError] = useState(false);

  if (project.customImageUrl && !imgError) {
    return (
      <img
        src={project.customImageUrl}
        alt={`ภาพประกอบ${project.title} เดือน${project.monthName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
      />
    );
  }

  return (
    <div className="transition-transform duration-200 group-hover:scale-105">
      <MonthIconSvg icon={project.icon} />
    </div>
  );
};

export const GiveGrowCalendar: React.FC<GiveGrowCalendarProps> = ({
  projects,
  onSelectProject,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');

  const filteredProjects = projects.filter((p) => {
    if (filter === 'active') return p.status === 'active';
    return true;
  });

  const activeCount = projects.filter((p) => p.status === 'active').length;

  return (
    <section id="give-and-grow" aria-labelledby="give-grow-heading" className="w-full max-w-[1320px] mx-auto px-4 sm:px-6">
      <div className="rounded-[2rem] bg-white border border-[#FCE5D8] p-5 sm:p-8 lg:p-10 shadow-sm">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 id="give-grow-heading" className="text-2xl sm:text-3xl font-bold text-[#2A231E] tracking-tight">
            Give &amp; Grow ส่งใจแบ่งปัน
          </h2>
          <p className="mt-2 text-base text-[#6B5E54]">
            โครงการแบ่งปันน้ำใจตลอดทั้งปี
          </p>
        </div>

        {/* Segmented Filter Controls */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex items-center gap-1 p-1 bg-[#FAF3EB] rounded-xl border border-[#F0E1D3]">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-white text-[#2A231E] shadow-xs'
                  : 'text-[#7A685B] hover:text-[#2A231E]'
              }`}
            >
              ทั้งปี (12 เดือน)
            </button>
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filter === 'active'
                  ? 'bg-white text-[#2A231E] shadow-xs'
                  : 'text-[#7A685B] hover:text-[#2A231E]'
              }`}
            >
              โครงการที่เปิดรับ ({activeCount})
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group text-left rounded-3xl bg-[#FFFDFB] border border-[#F6E4D8] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:rotate-[0.6deg] hover:shadow-md hover:border-[#EAC8B3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97757] flex flex-col cursor-pointer"
            >
              {/* Pastel Illustration or Custom Image Header */}
              <div
                className={`w-full h-36 bg-gradient-to-br ${project.headerGradient} flex items-center justify-center relative overflow-hidden`}
              >
                <ProjectCardHeaderMedia project={project} />
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col items-center justify-between text-center bg-[#FFF9F5] w-full">
                <div className="w-full">
                  <h3 className="text-lg font-bold text-[#E68A73]">
                    {project.monthName}
                  </h3>

                  {project.status === 'active' ? (
                    <>
                      <p className="mt-2 text-base font-bold text-[#2A231E] leading-snug">
                        {project.title}
                      </p>
                      <p className="mt-1.5 text-sm text-[#6B5E54] leading-relaxed line-clamp-2">
                        {project.shortDesc}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-[#9C8D82]">
                      {project.title}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-2 flex items-center justify-center gap-1.5 text-xs font-medium">
                  {project.submissionsClosed ? (
                    <span className="inline-flex items-center gap-0.5 text-[#8C7B6E] group-hover:text-[#9E340E] transition-colors">
                      ดูรายละเอียดโครงการ (ปิดรับลงชื่อ)
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  ) : project.status === 'active' ? (
                    <span className="inline-flex items-center gap-0.5 text-[#7A6B60] group-hover:text-[#9E340E] transition-colors">
                      แตะเพื่อดูรายละเอียด
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[#9C8D82] group-hover:text-[#6B5E54] transition-colors">
                      ร่วมเสนอไอเดียโครงการ
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

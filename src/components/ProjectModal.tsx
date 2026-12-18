import React, { useEffect, useState } from 'react';
import { CheckCircle2, HeartHandshake, Lightbulb, Lock, X } from 'lucide-react';
import type { GiveGrowProject, GiveGrowRegistration } from '../data/kindnessData';
import { MonthIconSvg } from './Illustrations';

interface ProjectModalProps {
  project: GiveGrowProject | null;
  onClose: () => void;
  onRegisterParticipant: (registration: Omit<GiveGrowRegistration, 'id' | 'submittedAt'>) => void;
  onSubmitIdea: (projectId: string, monthName: string, idea: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onRegisterParticipant,
  onSubmitIdea,
}) => {
  const [department, setDepartment] = useState('');
  const [interested, setInterested] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSubmitted, setRegSubmitted] = useState(false);

  const [ideaInput, setIdeaInput] = useState('');
  const [ideaError, setIdeaError] = useState('');
  const [ideaSubmitted, setIdeaSubmitted] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setDepartment('');
    setInterested(false);
    setRegError('');
    setRegSubmitted(false);
    setIdeaInput('');
    setIdeaError('');
    setIdeaSubmitted(false);
    setImgError(false);

    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  const handleRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedDept = department.trim();
    if (trimmedDept.length < 2) {
      setRegError('กรุณาระบุชื่อสำนักของคุณ');
      return;
    }
    if (!interested) {
      setRegError('กรุณาติ๊กเลือกช่อง “สนใจเข้าร่วมโครงการนี้” ก่อนส่งข้อมูล');
      return;
    }

    onRegisterParticipant({
      projectId: project.id,
      monthName: project.monthName,
      projectTitle: project.title,
      department: trimmedDept,
      interested: true,
    });

    setRegSubmitted(true);
    setRegError('');
    setDepartment('');
    setInterested(false);
  };

  const handleIdeaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ideaInput.trim();
    if (trimmed.length < 4) {
      setIdeaError('กรุณาพิมพ์ไอเดียอย่างน้อย 4 ตัวอักษร');
      return;
    }
    onSubmitIdea(project.id, project.monthName, trimmed);
    setIdeaInput('');
    setIdeaError('');
    setIdeaSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl bg-[#FFFDFB] border border-[#F0DFD3] shadow-2xl overflow-hidden animate-card-reveal max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างรายละเอียดโครงการ"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#2A231E] flex items-center justify-center transition-colors cursor-pointer shadow-xs"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top pastel banner */}
        <div
          className={`px-6 py-7 bg-gradient-to-br ${project.headerGradient} flex items-center gap-5 shrink-0`}
        >
          <div className="shrink-0">
            {project.customImageUrl && !imgError ? (
              <img
                src={project.customImageUrl}
                alt={`ภาพประกอบ${project.title}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-20 h-20 rounded-2xl object-cover border border-white/60 shadow-sm"
              />
            ) : (
              <MonthIconSvg icon={project.icon} />
            )}
          </div>
          <div>
            <p className="text-xs font-bold text-[#9A4215]">
              Give &amp; Grow · ประจำเดือน{project.monthName}
            </p>
            <h3 id="project-modal-title" className="mt-1 text-xl sm:text-2xl font-bold text-[#2A231E]">
              {project.title}
            </h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-5">
          {project.status === 'active' ? (
            <>
              <div>
                <h4 className="text-xs font-semibold text-[#8C7B6E]">รายละเอียดโครงการ</h4>
                <p className="mt-1.5 text-sm sm:text-base text-[#3E342D] leading-relaxed">
                  {project.fullDesc}
                </p>
              </div>

              {project.impactGoal && (
                <div className="rounded-2xl bg-[#FFF6EC] border border-[#FAD6AF] p-4">
                  <p className="text-xs font-semibold text-[#9E340E]">เป้าหมายความตั้งใจร่วมกัน</p>
                  <p className="mt-1 text-sm font-medium text-[#2A231E]">{project.impactGoal}</p>
                </div>
              )}

              {project.howToJoin && (
                <div>
                  <h4 className="text-xs font-semibold text-[#8C7B6E]">ขั้นตอนการร่วมแบ่งปัน</h4>
                  <ol className="mt-2 space-y-2">
                    {project.howToJoin.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4A3F37]">
                        <span className="w-5 h-5 rounded-full bg-[#F5EAE0] text-[#9E340E] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {project.partnerOrg && (
                <p className="text-xs text-[#7A6B60] pt-2 border-t border-[#EFE5DB]">
                  หน่วยงานปลายทาง: {project.partnerOrg}
                </p>
              )}

              {/* Simplified Sign-up Form or Closed Notice */}
              {project.submissionsClosed ? (
                <div className="rounded-2xl bg-[#FAF4EE] border border-[#E5D5C3] p-4 flex items-start gap-3">
                  <Lock className="w-5 h-5 text-[#9E340E] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#2A231E]">
                      ปิดรับการลงชื่อเข้าร่วมและตอบคำถามสำหรับเดือน{project.monthName}แล้ว
                    </p>
                    <p className="mt-1 text-xs text-[#6B5E54] leading-relaxed">
                      ผู้ดูแลโครงการได้ปิดการส่งข้อมูลของเดือนนี้ คุณยังสามารถอ่านรายละเอียด เป้าหมาย และข้อมูลโครงการด้านบนได้ตามปกติ
                    </p>
                  </div>
                </div>
              ) : regSubmitted ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-emerald-900">
                      บันทึกข้อมูลความประสงค์เข้าร่วมเรียบร้อยแล้ว
                    </p>
                    <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                      ขอบคุณที่ร่วมแบ่งปัน ข้อมูลของสำนักถูกส่งเก็บไว้ให้ผู้ดูแลระบบเพื่อใช้ประกอบการดำเนินโครงการแล้ว
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleRegistrationSubmit}
                  className="rounded-2xl bg-[#FAF6F0] border border-[#E8DDD0] p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#9E340E]">
                    <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                    <span>ลงชื่อแจ้งความประสงค์เข้าร่วมโครงการ</span>
                  </div>

                  <div>
                    <label htmlFor="reg-dept" className="block text-xs font-semibold text-[#57493F] mb-1.5">
                      สำนัก *
                    </label>
                    <input
                      id="reg-dept"
                      type="text"
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        if (regError) setRegError('');
                      }}
                      placeholder="พิมพ์ชื่อสำนัก เช่น สำนักเทคโนโลยีดิจิทัล"
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD2C3] text-sm text-[#2A231E] placeholder:text-[#A8988B] focus:outline-none focus:ring-2 focus:ring-[#9E340E]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer select-none py-1">
                    <input
                      type="checkbox"
                      checked={interested}
                      onChange={(e) => {
                        setInterested(e.target.checked);
                        if (regError) setRegError('');
                      }}
                      className="w-4 h-4 rounded border-[#CBBAA8] accent-[#9E340E] cursor-pointer"
                    />
                    <span className="text-sm font-medium text-[#2A231E]">
                      สนใจเข้าร่วมโครงการนี้
                    </span>
                  </label>

                  {regError && <p className="text-xs font-medium text-red-600">{regError}</p>}

                  <button
                    type="submit"
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#9E340E] hover:bg-[#842909] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    ส่งความประสงค์เข้าร่วม
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="space-y-3">
                <p className="text-sm sm:text-base text-[#4A3F37] leading-relaxed">
                  {project.shortDesc} — โครงการประจำเดือน{project.monthName}กำลังอยู่ในช่วงวางแผนและคัดเลือกกิจกรรมที่สร้างประโยชน์ให้ชุมชนมากที่สุด
                </p>
                {project.fullDesc && project.fullDesc.trim() !== project.shortDesc.trim() && (
                  <p className="text-sm text-[#57493F] leading-relaxed">{project.fullDesc}</p>
                )}
                {project.impactGoal && (
                  <div className="rounded-2xl bg-[#FFF6EC] border border-[#FAD6AF] p-4">
                    <p className="text-xs font-semibold text-[#9E340E]">เป้าหมายความตั้งใจร่วมกัน</p>
                    <p className="mt-1 text-sm font-medium text-[#2A231E]">{project.impactGoal}</p>
                  </div>
                )}
              </div>

              {project.submissionsClosed ? (
                <div className="rounded-2xl bg-[#FAF4EE] border border-[#E5D5C3] p-4 flex items-start gap-3">
                  <Lock className="w-5 h-5 text-[#9E340E] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#2A231E]">
                      ปิดรับการส่งไอเดียและคำถามสำหรับเดือน{project.monthName}แล้ว
                    </p>
                    <p className="mt-1 text-xs text-[#6B5E54] leading-relaxed">
                      ผู้ดูแลโครงการได้ปิดการตอบคำถามของเดือนนี้ชั่วคราว คุณยังสามารถเปิดดูรายละเอียดโครงการได้ตามปกติ
                    </p>
                  </div>
                </div>
              ) : ideaSubmitted ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-emerald-900">ส่งไอเดียโครงการเรียบร้อยแล้ว</p>
                    <p className="mt-1 text-xs text-emerald-800">
                      ข้อเสนอของคุณถูกบันทึกให้ผู้ดูแลระบบพิจารณาสำหรับเดือน{project.monthName}แล้ว
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleIdeaSubmit} className="rounded-2xl bg-[#FFF9F4] border border-[#F3E2D5] p-4 space-y-3">
                  <label htmlFor="idea-input" className="flex items-center gap-1.5 text-xs font-semibold text-[#9E340E]">
                    <Lightbulb className="w-4 h-4" aria-hidden="true" />
                    ร่วมเสนอไอเดียโครงการแบ่งปันสำหรับเดือน{project.monthName}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="idea-input"
                      type="text"
                      value={ideaInput}
                      onChange={(e) => {
                        setIdeaInput(e.target.value);
                        if (ideaError) setIdeaError('');
                      }}
                      placeholder="เช่น บริจาคอาหารสัตว์จรจัด, ปลูกป่าชายเลน..."
                      className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#E2D3C5] text-sm text-[#2A231E] placeholder:text-[#A8988B] focus:outline-none focus:ring-2 focus:ring-[#D97757]"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#9E340E] hover:bg-[#842909] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      ส่งไอเดีย
                    </button>
                  </div>
                  {ideaError && <p className="text-xs text-red-600">{ideaError}</p>}
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Calculator,
  FlaskConical,
  Atom,
  TestTube2,
  Dna,
  BookOpen,
  Leaf,
  Globe,
  Brain,
  Sparkles,
} from 'lucide-react';
import { fetchSubjects, getCachedSubjects } from '../api/client';

const ICON_MAP = {
  Calculator,
  FlaskConical,
  Atom,
  TestTube2,
  Dna,
  BookOpen,
  Leaf,
  Globe,
  Brain,
  Sparkles,
};

export function SubjectSection() {
  const initialCached = getCachedSubjects();
  const [subjects, setSubjects] = useState(initialCached || []);
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchSubjects()
      .then((res) => {
        if (active) {
          setSubjects(res.subjects || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="subjects-section" className="py-5 tw-bg-white tw-border-t tw-border-slate-200">
      <div className="container-lg">
        <div className="text-center tw-max-w-2xl tw-mx-auto tw-mb-8">
          <span className="tw-inline-block tw-px-3 tw-py-1 tw-rounded-full tw-bg-blue-50 tw-text-blue-700 tw-font-extrabold tw-text-xs tw-uppercase tw-tracking-wider tw-mb-2">
            Curriculum Mix
          </span>
          <h2 className="kt-display tw-text-3xl tw-font-bold tw-text-slate-900">
            Subjects Inside the Arena
          </h2>
          <p className="tw-text-slate-600 tw-font-semibold">
            Every match automatically blends subjects suited to your selected difficulty level.
          </p>
        </div>

        {loading && (
          <div className="text-center py-4 tw-text-slate-500 tw-font-bold">
            Loading subject catalog...
          </div>
        )}

        {error && (
          <div className="alert alert-warning text-center tw-font-semibold" role="alert">
            Could not load live subject counts from server ({error}). Start the backend API to browse live counts.
          </div>
        )}

        {!loading && !error && (
          <div className="row g-3">
            {subjects.map((subj) => {
              const IconComponent = ICON_MAP[subj.icon] || BookOpen;
              return (
                <div key={subj.slug} className="col-sm-6 col-lg-4 col-xl-3">
                  <div className="tw-h-full tw-rounded-2xl tw-p-4 tw-border tw-border-slate-200 tw-bg-slate-50/60 hover:tw-bg-white hover:tw-shadow-md tw-transition-all">
                    <div className="tw-flex tw-items-center tw-justify-between tw-mb-3">
                      <span
                        className="tw-inline-flex tw-items-center tw-justify-center tw-w-10 tw-h-10 tw-rounded-xl tw-text-white"
                        style={{ backgroundColor: subj.color || '#2563EB' }}
                      >
                        <IconComponent size={20} />
                      </span>
                      <span className="tw-text-xs tw-font-extrabold tw-px-2.5 tw-py-1 tw-rounded-full tw-bg-white tw-border tw-border-slate-200 tw-text-slate-700">
                        {subj.questionCounts?.total || 0} Qs
                      </span>
                    </div>
                    <h3 className="kt-display tw-text-lg tw-font-bold tw-text-slate-900 tw-mb-1">
                      {subj.subjectName}
                    </h3>
                    <p className="tw-text-xs tw-text-slate-600 tw-font-semibold tw-mb-2">
                      {subj.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

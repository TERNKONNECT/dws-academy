import { useEffect, useState } from "react";
import MainLayout from "@/components/layouts/MainLayout";
import HeroSection from "@/components/home/HeroSection";
import WebinarCallout from "@/components/home/WebinarCallout";
import TrustStrip from "@/components/home/TrustStrip";
import PromoVideo from "@/components/home/PromoVideo";
import LearningPaths from "@/components/home/LearningPaths";
import FeaturedCourses from "@/components/home/FeaturedCourses";
import IntakeCalendar from "@/components/home/IntakeCalendar";
import FacultyPreview from "@/components/home/FacultyPreview";
import Books from "@/components/home/Books";
import Testimonials from "@/components/home/Testimonials";
import Scholarships from "@/components/home/Scholarships";
import ArticlesNewsletter from "@/components/home/ArticlesNewsletter";

import FinalCta from "@/components/home/FinalCta";
import { api } from "@/services/api";
import { testimonialsApi, type Testimonial } from "@/api/testimonials";
import type { Course, Instructor } from "@/types";

const dedupeInstructors = (courses: Course[]): Instructor[] => {
  const byName = new Map<string, Instructor>();
  for (const course of courses) {
    if (!byName.has(course.instructor.name)) {
      byName.set(course.instructor.name, course.instructor);
    }
  }
  return Array.from(byName.values());
};

const Index = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const featured = await api.getFeaturedCourses();
        if (!active) return;
        setCourses(featured);
      } finally {
        if (active) setLoadingCourses(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    testimonialsApi.getAll().then((data) => {
      if (active) setTestimonials(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <MainLayout>
      <HeroSection />
      <TrustStrip />
      <PromoVideo />
      <WebinarCallout />
      <LearningPaths />
      <FeaturedCourses courses={courses} loading={loadingCourses} />
      <IntakeCalendar />
      <FacultyPreview />
      <Books />
      <Testimonials testimonials={testimonials} />
      <Scholarships />
      <ArticlesNewsletter />
      <FinalCta />
    </MainLayout>
  );
};

export default Index;

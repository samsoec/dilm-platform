import type { ComponentType } from "react";

import { ContactInquirySection } from "./ContactInquirySection";
import { DataTableSection } from "./DataTableSection";
import { FeatureGridSection } from "./FeatureGridSection";
import { EntityContactsSection } from "./EntityContactsSection";
import { LocationMapSection } from "./LocationMapSection";
import { ArticleHeaderSection } from "./ArticleHeaderSection";
import { IrContactSection } from "./IrContactSection";
import { IrDocumentsSection } from "./IrDocumentsSection";
import { JobDetailSection } from "./JobDetailSection";
import { JobListingSection } from "./JobListingSection";
import { JobShowcaseSection } from "./JobShowcaseSection";
import { PageHeroSection } from "./PageHeroSection";
import { PostArticleSection } from "./PostArticleSection";
import { PostListingSection } from "./PostListingSection";
import { PublicationHeroSection } from "./PublicationHeroSection";
import { RecordHeroSection } from "./RecordHeroSection";
import { RichTextSection } from "./RichTextSection";
import { StubBlock } from "./StubBlock";
import { TimelineSection } from "./TimelineSection";
import type { Block, BlockProps } from "./types";

export const blockComponents = {
  heroCarousel: StubBlock,
  pageHero: PageHeroSection,
  mediaText: StubBlock,
  featureGrid: FeatureGridSection,
  visionMission: StubBlock,
  timeline: TimelineSection,
  certifications: StubBlock,
  certificateGallery: StubBlock,
  awards: StubBlock,
  imageCarousel: StubBlock,
  testimonials: StubBlock,
  hotspotIllustration: StubBlock,
  ctaBanner: StubBlock,
  richText: RichTextSection,
  articleHeader: ArticleHeaderSection,
  productsSolutionsTabs: StubBlock,
  productShowcase: StubBlock,
  solutionShowcase: StubBlock,
  postShowcase: StubBlock,
  jobListing: JobListingSection,
  jobShowcase: JobShowcaseSection,
  irDocuments: IrDocumentsSection,
  entityMap: StubBlock,
  groupShowcase: StubBlock,
  entityContacts: EntityContactsSection,
  contactInquiry: ContactInquirySection,
  locationMap: LocationMapSection,
  recordHero: RecordHeroSection,
  productOverview: StubBlock,
  productSpecifications: StubBlock,
  productApplications: StubBlock,
  solutionImpact: StubBlock,
  solutionApplications: StubBlock,
  jobDetail: JobDetailSection,
  postArticle: PostArticleSection,
  publicationHero: PublicationHeroSection,
  postListing: PostListingSection,
  dataTable: DataTableSection,
  irContact: IrContactSection,
} satisfies {
  [K in Block["blockType"]]: ComponentType<
    BlockProps<Extract<Block, { blockType: K }>>
  >;
};

import { defineQuery } from "groq";

export const SUBMISSION_SETTINGS_QUERY =
	defineQuery(`*[_id == "submissionSettings" && _type == "submissionSettings"][0]{
		_rev,
		consentSummary,
		termsVersion,
		"pdfUrl": consentPdf.asset->url
	}`);

export const BOOKS_QUERY =
	defineQuery(`*[_type == "book" && defined(slug.current) && defined(title)] | order(featured desc, publishedYear desc, title asc, _id asc) {
  _id,
  title,
  "slug": slug.current,
  category,
  summary,
  publishedYear,
  priceKsh,
  featured,
  coverImage,
  "authors": coalesce((authors[]->)[defined(name)]{
    _id,
    name,
    "slug": slug.current
  }, [])
}`);

export const BOOK_BY_SLUG_QUERY =
	defineQuery(`*[_type == "book" && slug.current == $slug && defined(title)] | order(_id asc)[0] {
  _id,
  title,
  "slug": slug.current,
  category,
  summary,
  description,
  publishedYear,
  isbn,
  pages,
  priceKsh,
  coverImage,
  "authors": coalesce((authors[]->)[defined(name)]{
    _id,
    name,
    "slug": slug.current,
    credentials,
    photo,
    shortBio
  }, []),
  "otherBooks": *[
    _type == "book" && defined(slug.current) && defined(title) && slug.current != $slug
  ] | order(select(defined(^.category) && category == ^.category => 1, 0) desc, featured desc, publishedYear desc, title asc, _id asc)[0...4] {
    title,
    "slug": slug.current,
    coverImage
  },
  "testimonials": *[_type == "testimonial" && relatedBook._ref == ^._id] | order(displayOrder asc) {
    _id,
    quote,
    clientName,
    clientRole,
    avatar
  }
}`);

export const CLIENTELE_QUERY =
	defineQuery(`*[_type == "author" && defined(name) && name != ""]{
  name,
  credentials,
  photo,
  "book": (*[
    _type == "book" && defined(slug.current) && defined(title) && references(^._id) && ^._id in authors[]._ref
  ] | order(defined(coverImage.asset._ref) desc, publishedYear desc, title asc, _id asc))[0]{
    title,
    coverImage
  }
}[defined(book)] | order(name asc)`);

export const AUTHOR_BY_SLUG_QUERY =
	defineQuery(`*[_type == "author" && slug.current == $slug][0] {
  _id,
  name,
  "slug": slug.current,
  credentials,
  photo,
  shortBio,
  bio,
  "books": *[_type == "book" && references(^._id)] | order(publishedYear desc) {
    _id,
    title,
    "slug": slug.current,
    coverImage
  }
}`);

export const SERVICES_QUERY =
	defineQuery(`*[_type == "service"] | order(displayOrder asc, title asc) {
  _id,
  title,
  "slug": slug.current,
  category,
  printingType,
  shortDescription,
  deliverables,
  contactParam,
  featured
}`);

export const TEAM_MEMBERS_QUERY =
	defineQuery(`*[_type == "teamMember" && active == true] | order(displayOrder asc, name asc) {
  _id,
  name,
  role,
  photo,
  bio
}`);

export const TESTIMONIALS_QUERY =
	defineQuery(`*[_type == "testimonial" && featured == true && defined(quote) && defined(clientName)]
  | order(displayOrder asc, _id asc) {
  quote,
  clientName,
  clientRole,
  avatar,
  "relatedBook": relatedBook->{
    title,
    summary,
    "cover": coverImage{
      asset, crop, hotspot,
      "dimensions": asset->metadata.dimensions{height, width}
    }
  },
  "companionBook": select(companionBook._ref != relatedBook._ref => companionBook->{
    title,
    "cover": coverImage{
      asset, crop, hotspot,
      "dimensions": asset->metadata.dimensions{height, width}
    }
  })
}`);

export const LAUNCH_GALLERY_QUERY =
	defineQuery(`*[_id == "launchGallery" && _type == "launchGallery"][0].photos[defined(asset._ref)]{
  _key,
  alt,
  asset,
  crop,
  hotspot,
  "dimensions": asset->metadata.dimensions{height, width}
}`);

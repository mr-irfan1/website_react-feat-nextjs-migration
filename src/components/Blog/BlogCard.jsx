import { FaLinkedin } from "react-icons/fa"; // Import LinkedIn icon from react-icons

export function BlogCard({
  image,
  readTime,
  date,
  title,
  organizationName,
  isLinkedIn, // New prop to determine if the blog is on LinkedIn
}) {
  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-lg shadow-md">
      {/* Blog Image */}
      <div
        className="absolute w-full inset-0 bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/90" />

      {/* LinkedIn Badge */}
      {isLinkedIn && (
        <div className="absolute top-2 right-2 flex items-center justify-center rounded-full bg-blue-600 p-2 shadow-lg">
          <FaLinkedin className="text-white" size={20} />
        </div>
      )}

      {/* Blog Content */}
      <div className="absolute inset-x-0 bottom-0 p-4 text-white ">
        <div className="mb-1 flex items-center gap-2 text-sm font-light opacity-90">
          <span>{readTime}</span>
          <span>•</span>
          <span>{date}</span>
        </div>
        <h3 className="mb-2 text-lg font-medium">{title}</h3>
        <div className="flex items-center gap-2">
          <div>
            <img
              className="rounded-full h-5 w-5 my-auto"
              src="/logorasor.svg"
              alt="Logo"
            />
          </div>
          <span className="text-sm font-light">{organizationName}</span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, FileDown, Users, FileText, BookOpen } from "lucide-react";
import "./index.css";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function EventTabs({ categories = {} }) {
  const yearRegex = /^\d{4}$/;
  const hasYears =
    Object.keys(categories).length > 0 &&
    Object.keys(categories).every((key) => yearRegex.test(key));

  const [selectedYear, setSelectedYear] = useState("2025");
  const [selectedTab, setSelectedTab] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  const availableCategories = useMemo(
    () => (hasYears ? categories[selectedYear] || {} : categories),
    [hasYears, categories, selectedYear]
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const firstCategory = Object.keys(availableCategories).filter(
      (k) => k !== "link"
    )[0];
    setSelectedTab(firstCategory || null);
  }, [selectedYear, categories, availableCategories]);

  const activeLinks = hasYears
    ? categories[selectedYear]?.link || {}
    : categories.link || {};
  const downloadlink = activeLinks.url;
  const registerLink = activeLinks.registerUrl;

  return (
    <div className="min-h-screen bg-[#f8f9fa] md:p-6">
      <div className="md:container mx-auto">
        {/* Header buttons */}
        <div className="mb-8 flex flex-col md:flex-row justify-center items-center">
          <div className="flex md:flex-row flex-col md:items-center justify-center md:justify-between md:text-center space-y-4 md:space-y-0 md:space-x-4">
            <Button
              onClick={() => {
                if (registerLink) {
                  if (registerLink.startsWith("/")) {
                    router.push(registerLink);
                  } else {
                    const link = document.createElement("a");
                    link.href = registerLink;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }
                } else {
                  alert("Registration Closed");
                }
              }}
              variant="outline"
              className="text-xl p-6 border-[#861D1D] text-[#861D1D] hover:bg-[#861D1D] hover:text-white"
            >
              Register
            </Button>

            <Button
              onClick={() => {
                if (downloadlink) {
                  const link = document.createElement("a");
                  link.href = downloadlink;
                  link.setAttribute("download", "brochure.pdf");
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                } else {
                  alert("Brochure link not available.");
                }
              }}
              className="bg-[#DFA43A] text-xl p-6 hover:bg-[#DFA43A]/80 text-white"
            >
              <FileDown className="mr-2 h-4 w-4" /> Download brochure
            </Button>

            {hasYears && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="text-xl p-6 border text-white border-[#333] hover:bg-[#333] hover:text-white">
                    {selectedYear} <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {Object.keys(categories).map((year) => (
                    <DropdownMenuItem
                      key={year}
                      onClick={() => setSelectedYear(year)}
                    >
                      {year}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Tabs & Content */}
        <div className="grid grid-cols-8 md:grid-cols-12 gap-6">
          {/* Sidebar Tabs */}
          <div className="col-span-8 md:col-span-4 lg:col-span-3 min-w-full">
            <Card className="p-4">
              <Tabs
                value={selectedTab || ""}
                onValueChange={setSelectedTab}
                orientation={isMobile ? "horizontal" : "vertical"}
                className="w-full"
              >
                <TabsList
                  className={`flex ${
                    isMobile
                      ? "flex-row overflow-x-scroll pl-6 space-x-2"
                      : "flex-col space-y-2"
                  } h-auto bg-transparent`}
                >
                  {Object.keys(availableCategories)
                    .filter((key) => key !== "link")
                    .map((key) => (
                      <TabsTrigger key={key} value={key} className="tab-button">
                        {key === "Workshop" ? (
                          <BookOpen className="h-5 w-5" />
                        ) : key === "RRR" ? (
                          <Users className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                        {key}
                      </TabsTrigger>
                    ))}
                </TabsList>
              </Tabs>
            </Card>
          </div>

          {/* Main Content */}
          <div className="col-span-8 md:col-span-8 lg:col-span-9">
            <Card className="p-6 shadow-xl">
              <Tabs value={selectedTab || ""} onValueChange={setSelectedTab}>
                {Object.entries(availableCategories)
                  .filter(([key]) => key !== "link")
                  .map(([key, value]) => (
                    <TabsContent key={key} value={key} className="m-0">
                      <ScrollArea className="pr-4">
                        <div className="space-y-6">
                          <h2 className="text-3xl font-bold text-primary">
                            {value.subtitle}
                          </h2>
                          <p className="text-lg text-muted-foreground">
                            {value.subdesc}
                          </p>

                          {key === "Workshop" && value.image && (
                            <img
                              src={value.image}
                              alt={key}
                              className="rounded-lg w-full object-cover shadow-lg"
                            />
                          )}

                          {value.content?.map((section, index) => (
                            <div
                              key={index}
                              className="bg-secondary/10 p-6 rounded-lg"
                            >
                              <h3 className="text-xl font-semibold mb-4 text-primary">
                                {section.heading}
                              </h3>
                              <ul className="list-disc list-inside space-y-3 text-muted-foreground">
                                {section.list.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  ))}
              </Tabs>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventTabs;

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Cookies from "js-cookie";
import Common from "../Utils/Common";
import { toast } from "react-toastify";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableItem({ id, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
}

const AddTemplatePages = () => {
  const { id: storyId } = useParams();
  const navigate = useNavigate();

  const [isFace, setIsFace] = useState("true");
  const [htmlFile, setHtmlFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [htmlPreview, setHtmlPreview] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [showHtml, setShowHtml] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const [templateData, setTemplateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loader, setLoader] = useState(false);
  const [error, setError] = useState("");
  const [deleteTemplatepageId, setDeleteTemplatePageId] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = templateData.pages.findIndex((item) => item._id === active.id);
    const newIndex = templateData.pages.findIndex((item) => item._id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(templateData.pages, oldIndex, newIndex);
    setTemplateData((prev) => ({ ...prev, pages: reordered }));

    const orderedIds = reordered.map((item, index) => ({
      id: item._id,
      order: index + 1
    }));

    Common.callAPI("POST", {
      url: "api/updatePageOrders",
      data: {
        storyId,
        updates: orderedIds
      },
    });
  };

  useEffect(() => {
    if (!storyId) return;
    fetchTemplatesById(storyId);
  }, [storyId]);

  const handleHtmlFileChange = (e) => {
    const file = e.target.files[0];
    setHtmlFile(file);
    setShowHtml(false);

    if (file && file.type === "text/html") {
      const reader = new FileReader();
      reader.onload = (event) => {
        generateMergedPreview(event.target.result, imagePreview);
      };
      reader.readAsText(file);
    } else {
      toast.warning("Please upload a valid HTML file");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    setShowImage(false);

    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImagePreview(imageUrl);

      if (htmlFile) {
        const reader = new FileReader();
        reader.onload = (event) => {
          generateMergedPreview(event.target.result, imageUrl);
        };
        reader.readAsText(htmlFile);
      }
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!storyId) return toast.error("Story ID is missing");
    if (!htmlFile) return toast.warning("Upload HTML file");
    if (!imageFile) return toast.warning("Upload image file");

    setLoader(true)
    const form = new FormData();
    form.append("storyId", storyId);
    form.append("isFace", isFace);
    form.append("htmldata", htmlFile);
    form.append("url", imageFile);

    const token = Cookies.get("token");

    const result = await Common.callAPI("POST", {
      url: `api/addTemplatePages/${storyId}`,
      data: form,
      isFormData: true,
      token,
    });
    setLoader(false)
    if (!result?.status) {
      if (result?.errorCode === "InvalidToken") {
        toast.error("Session expired. Please log in again.");
        navigate("/login");
      } else {
        toast.error(result?.message || "Something went wrong");
      }
      return;
    }
    toast.success("Template Page Added Successfully!");
    await fetchTemplatesById(storyId);
    e.target.reset();
  };

  const fetchTemplatesById = async (id) => {
    try {
      const res = await Common.callAPI("GET", {
        url: `api/getTemplatesbyId/${id}`,
      });

      if (!res?.status || !res.data) {
        throw new Error("Invalid API response");
      }

      const data = res.data;
      const updatedPages = (data.pages || []).map((page) => ({
        ...page,
        htmldata: page.htmldata?.replace(/{{image}}/g, page.url).replace(/{{name}}/g, 'demo'),
      }));

      setTemplateData({ ...data, pages: updatedPages });
    } catch (err) {
      console.error("API Error:", err);
      setError(err.message || "Failed to load template data");
    } finally {
      setLoading(false);
    }
  };

  const generateMergedPreview = (htmlString, imageUrl) => {
    if (!htmlString) return;
    let mergedHtml = htmlString;

    if (imageUrl) {
      mergedHtml = mergedHtml.replace(/{{image}}/g, imageUrl);
    }

    mergedHtml = mergedHtml.replace(/{{name}}/g, 'demo');
    setHtmlPreview(mergedHtml);
  };

  return (
    <div className="flex flex-col gap-10 p-10 bg-gray-100 min-h-screen">
      {/* Top: Preview and Form */}
      <div className="flex gap-10">
        {/* Preview */}
        <div className="w-1/2 bg-white p-4 rounded shadow">
          <h2 className="text-xl font-bold mb-4">Preview</h2>

          {/* HTML Preview */}
          <div className="mb-6">
            {htmlPreview ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                    onClick={() => setShowHtml(!showHtml)}
                  >
                    {showHtml ? "Hide Preview" : "Template Preview"}
                  </button>
                </div>
                {showHtml && (
                  <div
                    style={{ marginTop: "300px" }}
                    dangerouslySetInnerHTML={{ __html: htmlPreview }}
                  />
                )}
              </>
            ) : (
              <p>No HTML file selected</p>
            )}
          </div>

          {/* Image Preview */}
          {/* <div>
            <p className="text-gray-700 font-medium">Image Preview:</p>
            {imagePreview ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                    onClick={() => setShowImage(!showImage)}
                  >
                    {showImage ? "Hide Image" : "View Image"}
                  </button>
                </div>
                {showImage && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-w-full border rounded shadow"
                  />
                )}
              </>
            ) : (
              <p>No image selected</p>
            )}
          </div> */}
        </div>

        {/* Form */}
        <div className="w-1/2 bg-gray-900 text-white p-6 rounded shadow">
          <h1 className="text-2xl font-bold mb-6 text-center">Add Template Page</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-semibold block mb-1">Is Face</label>
              <select
                value={isFace}
                onChange={(e) => setIsFace(e.target.value)}
                className="w-full p-2 border rounded text-black"
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Upload HTML File</label>
              <input
                type="file"
                accept=".html"
                onChange={handleHtmlFileChange}
                className="w-full p-2 text-white"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Upload Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full p-2 text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loader}
              style={{marginTop:'20px'}}
            >
              {loader ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>
      </div>

      {/* Drag and Drop List */}
      <div className="w-full">
        {loading ? (
          <p>Loading template pages...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : templateData ? (
          <>
            <h1 className="text-xl font-bold mb-4">Template Pages</h1>

            {templateData.pages && templateData.pages.length > 0 ? (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={templateData.pages.map((p) => p._id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {templateData.pages.map((page, index) => (
                      <div key={page._id} className="relative">
                        <SortableItem id={page._id}>
                          <div className="border p-4 rounded shadow bg-white">
                            <h3 className="font-semibold mb-2">Page {index + 1}</h3>
                            {page.htmldata && (
                              <div
                                className="bg-gray-100 p-2 rounded"
                                dangerouslySetInnerHTML={{ __html: page.htmldata }}
                              />
                            )}
                          </div>
                        </SortableItem>

                        <div style={{ justifyContent: "center", gap: '10px', display: 'flex', marginTop: '20px' }}>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/UpdateTemplatePages/${page._id}`)
                            }
                            className="bg-yellow-500 text-white px-4 py-1 rounded"
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            // onClick={() => handleDeletePage(page._id)}
                            onClick={() => setDeleteTemplatePageId(page._id)}


                            className="bg-red-600 text-white px-4 py-1 rounded"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            ) : (
              <p>  No template pages available, please add Templates...</p>
            )}
          </>
        ) : null}
      </div>
      {deleteTemplatepageId && (
        <div className="popup-overlay">
          <div className="popup-container w-[90%] max-w-sm p-5 bg-white rounded shadow-lg text-center">
            <h2 className="text-lg font-bold mb-3">Confirm Deletion</h2>
            <p className="mb-4">Are you sure you want to delete this Template Page?</p>
            <div style={{ justifyContent: 'center', display: 'flex', gap: '10px' }}>
              <button
                onClick={async () => {
                  const token = Cookies.get("token");
                  const res = await Common.callAPI("DELETE", {
                    url: "api/deleteTemplatePage",
                    data: { id: deleteTemplatepageId },
                    token,
                  });
                  if (res?.status) {
                    toast.success("Template page deleted successfully..");
                    await fetchTemplatesById(storyId);
                  } else {
                    toast.error("Failed to delete template page...");
                  }
                  setDeleteTemplatePageId(null);
                }}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteTemplatePageId(null)}
                className="bg-gray-300 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddTemplatePages;

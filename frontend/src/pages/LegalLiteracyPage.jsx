import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api.js";

export default function LegalLiteracyPage() {
    const { user } = useAuth();
    const isAdmin = user && (user.role?.includes("ADMIN") || localStorage.getItem("role")?.includes("ADMIN"));
    
    const [content, setContent] = useState([]);
    const [filteredContent, setFilteredContent] = useState([]);
    const [selectedContent, setSelectedContent] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [filters, setFilters] = useState({
        search: "",
        type: "",
        category: ""
    });
    const [loading, setLoading] = useState(true);
    const [deleteLoading, setDeleteLoading] = useState(null);
    
    // Form state for adding new content
    const [formData, setFormData] = useState({
        title: "",
        content: "",
        contentType: "BLOG",
        category: "",
        summary: "",
        tags: "",
        isPublished: true
    });

    useEffect(() => {
        loadContent();
    }, []);

    useEffect(() => {
        filterContent();
    }, [filters, content]);

    const loadContent = async () => {
        try {
            const res = await api.get("/legal-content");
            const contentData = res.data || [];
            
            // Ensure all content has viewCount initialized (from database)
            const normalizedContent = contentData.map(item => ({
                ...item,
                viewCount: item.viewCount != null ? item.viewCount : 0
            }));
            
            setContent(normalizedContent);
            setFilteredContent(normalizedContent);
        } catch (error) {
            console.error("Error loading legal content:", error);
            // Don't use sample content - show empty state instead
            // This ensures view counts are always from the database
            setContent([]);
            setFilteredContent([]);
        } finally {
            setLoading(false);
        }
    };

    const filterContent = () => {
        let filtered = [...content];
        
        if (filters.search) {
            filtered = filtered.filter(item =>
                item.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
                item.content?.toLowerCase().includes(filters.search.toLowerCase()) ||
                item.category?.toLowerCase().includes(filters.search.toLowerCase())
            );
        }
        
        if (filters.type) {
            filtered = filtered.filter(item => item.contentType === filters.type);
        }
        
        if (filters.category) {
            filtered = filtered.filter(item => item.category?.toLowerCase().includes(filters.category.toLowerCase()));
        }
        
        setFilteredContent(filtered);
    };

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const handleCardClick = async (item) => {
        try {
            // Fetch full content from API - this will increment view count on backend
            const res = await api.get(`/legal-content/${item.id}`);
            const updatedContent = res.data || item;
            
            // Get the updated view count from the response
            const newViewCount = updatedContent.viewCount || (item.viewCount || 0) + 1;
            
            setSelectedContent({
                ...updatedContent,
                viewCount: newViewCount
            });
            
            // Update the view count in local state immediately
            setContent(prevContent => 
                prevContent.map(c => 
                    c.id === item.id 
                        ? { ...c, viewCount: newViewCount }
                        : c
                )
            );
            
            // Update filtered content as well
            setFilteredContent(prevFiltered => 
                prevFiltered.map(c => 
                    c.id === item.id 
                        ? { ...c, viewCount: newViewCount }
                        : c
                )
            );
        } catch (error) {
            console.error("Error fetching content:", error);
            // If API fails, still show the content but increment locally
            const incrementedCount = (item.viewCount || 0) + 1;
            setSelectedContent({
                ...item,
                viewCount: incrementedCount
            });
            setContent(prevContent => 
                prevContent.map(c => 
                    c.id === item.id 
                        ? { ...c, viewCount: incrementedCount }
                        : c
                )
            );
            setFilteredContent(prevFiltered => 
                prevFiltered.map(c => 
                    c.id === item.id 
                        ? { ...c, viewCount: incrementedCount }
                        : c
                )
            );
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedContent(null);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this content?")) {
            return;
        }

        try {
            setDeleteLoading(id);
            await api.delete(`/legal-content/${id}`);
            // Close modal if the deleted content is currently open
            if (selectedContent && selectedContent.id === id) {
                setShowModal(false);
                setSelectedContent(null);
            }
            await loadContent(); // Reload content
            alert("Content deleted successfully!");
        } catch (error) {
            console.error("Error deleting content:", error);
            alert("Failed to delete content. Please try again.");
        } finally {
            setDeleteLoading(null);
        }
    };

    const handleAddContent = async (e) => {
        e.preventDefault();
        try {
            await api.post("/legal-content", formData);
            alert("Content added successfully!");
            setShowAddModal(false);
            setFormData({
                title: "",
                content: "",
                contentType: "BLOG",
                category: "",
                summary: "",
                tags: "",
                isPublished: true
            });
            await loadContent();
        } catch (error) {
            console.error("Error adding content:", error);
            alert("Failed to add content. Please try again.");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "";
        try {
            return new Date(dateString).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });
        } catch (e) {
            return "";
        }
    };

    return (
        <>
            <style>{`
                @media (max-width: 768px) {
                    .modal-dialog {
                        margin: 0.5rem !important;
                        max-width: calc(100% - 1rem) !important;
                    }
                    .modal-content {
                        border-radius: 0.5rem;
                    }
                    .card {
                        margin-bottom: 1rem;
                    }
                }
                .content-text {
                    font-size: 1.1rem;
                    line-height: 1.8;
                    color: #333;
                }
                .modal-body {
                    max-height: calc(100vh - 200px);
                    overflow-y: auto;
                }
            `}</style>
            <div className="container-fluid" style={{ marginTop: "80px" }}>
            {/* Hero Section */}
            <section className="bg-primary text-white py-5 mb-5">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-8 mx-auto text-center">
                            <h1 className="display-4 fw-bold mb-3">Legal Literacy Center</h1>
                            <p className="lead">Empower yourself with legal knowledge</p>
                            {isAdmin && (
                                <button 
                                    className="btn btn-light mt-3"
                                    onClick={() => setShowAddModal(true)}
                                >
                                    <i className="fas fa-plus me-2"></i>Add New Content
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Search and Filters */}
            <div className="container mb-4">
                <div className="card shadow-sm border-0">
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-4">
                                <div className="position-relative">
                                    <i className="fas fa-search position-absolute" style={{ left: "15px", top: "50%", transform: "translateY(-50%)", color: "#6c757d", zIndex: 10 }}></i>
                                    <input
                                        type="text"
                                        className="form-control ps-5"
                                        placeholder="Search articles..."
                                        name="search"
                                        value={filters.search}
                                        onChange={handleFilterChange}
                                    />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <select
                                    className="form-select"
                                    name="type"
                                    value={filters.type}
                                    onChange={handleFilterChange}
                                >
                                    <option value="">All Types</option>
                                    <option value="BLOG">Blog</option>
                                    <option value="FAQ">FAQ</option>
                                    <option value="WEBINAR">Webinar</option>
                                    <option value="PODCAST">Podcast</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Category (e.g., Constitutional Law)..."
                                    name="category"
                                    value={filters.category}
                                    onChange={handleFilterChange}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="container mb-5">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : filteredContent.length > 0 ? (
                    <div className="row g-4">
                        {filteredContent.map((item) => (
                            <div key={item.id} className="col-md-6 col-lg-4">
                                <div 
                                    className="card h-100 shadow-sm border-0" 
                                    style={{ 
                                        transition: "transform 0.3s, box-shadow 0.3s",
                                        cursor: "pointer"
                                    }}
                                    onMouseEnter={(e) => { 
                                        e.currentTarget.style.transform = "translateY(-5px)"; 
                                        e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)"; 
                                    }}
                                    onMouseLeave={(e) => { 
                                        e.currentTarget.style.transform = "translateY(0)"; 
                                        e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)"; 
                                    }}
                                    onClick={() => handleCardClick(item)}
                                >
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <span className={`badge ${
                                                item.contentType === "BLOG" ? "bg-primary" :
                                                item.contentType === "FAQ" ? "bg-success" :
                                                item.contentType === "WEBINAR" ? "bg-warning" : "bg-danger"
                                            }`}>
                                                {item.contentType || "BLOG"}
                                            </span>
                                            {item.category && (
                                                <small className="text-muted">{item.category}</small>
                                            )}
                                        </div>
                                        <h5 className="card-title fw-bold mb-3">{item.title}</h5>
                                        <p className="card-text text-muted small mb-3">
                                            {item.summary || item.content?.substring(0, 150)}...
                                        </p>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <small className="text-muted">
                                                <i className="fas fa-eye me-1"></i>{item.viewCount || 0} views
                                            </small>
                                            {isAdmin && (
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(item.id);
                                                    }}
                                                    disabled={deleteLoading === item.id}
                                                >
                                                    {deleteLoading === item.id ? (
                                                        <span className="spinner-border spinner-border-sm" role="status"></span>
                                                    ) : (
                                                        <i className="fas fa-trash"></i>
                                                    )}
                                                </button>
                                            )}
                                            {!isAdmin && (
                                                <button className="btn btn-sm btn-outline-primary">
                                                    Read More
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-5">
                        <i className="fas fa-search fa-3x text-muted mb-3"></i>
                        <h4 className="text-muted">No content found</h4>
                        <p className="text-muted">Try adjusting your search criteria.</p>
                        <button 
                            className="btn btn-primary" 
                            onClick={() => setFilters({ search: "", type: "", category: "" })}
                        >
                            <i className="fas fa-refresh me-2"></i>Clear Filters
                        </button>
                    </div>
                )}
            </div>

            {/* Content Detail Modal */}
            {showModal && selectedContent && (
                <div 
                    className="modal fade show" 
                    style={{ 
                        display: "block", 
                        backgroundColor: "rgba(0,0,0,0.5)",
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 1050,
                        overflow: "auto"
                    }}
                    onClick={handleCloseModal}
                >
                    <div 
                        className="modal-dialog modal-dialog-scrollable modal-lg" 
                        style={{
                            margin: "1.75rem auto",
                            maxWidth: "90%"
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content">
                            <div className="modal-header">
                                <div className="d-flex align-items-center w-100">
                                    <span className={`badge me-2 ${
                                        selectedContent.contentType === "BLOG" ? "bg-primary" :
                                        selectedContent.contentType === "FAQ" ? "bg-success" :
                                        selectedContent.contentType === "WEBINAR" ? "bg-warning" : "bg-danger"
                                    }`}>
                                        {selectedContent.contentType || "BLOG"}
                                    </span>
                                    {selectedContent.category && (
                                        <small className="text-muted me-2">{selectedContent.category}</small>
                                    )}
                                </div>
                                <button 
                                    type="button" 
                                    className="btn-close" 
                                    onClick={handleCloseModal}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <h2 className="fw-bold mb-3">{selectedContent.title}</h2>
                                {selectedContent.summary && (
                                    <p className="lead text-muted mb-4">{selectedContent.summary}</p>
                                )}
                                <div className="content-text" style={{ whiteSpace: "pre-wrap", lineHeight: "1.8" }}>
                                    {selectedContent.content}
                                </div>
                                {selectedContent.tags && (
                                    <div className="mt-4">
                                        <strong>Tags: </strong>
                                        {selectedContent.tags.split(",").map((tag, idx) => (
                                            <span key={idx} className="badge bg-secondary me-1">{tag.trim()}</span>
                                        ))}
                                    </div>
                                )}
                                <div className="mt-4 text-muted small">
                                    <i className="fas fa-eye me-1"></i>{selectedContent.viewCount || 0} views
                                    {selectedContent.createdAt && (
                                        <span className="ms-3">
                                            <i className="fas fa-calendar me-1"></i>
                                            Published: {formatDate(selectedContent.createdAt)}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button 
                                    type="button" 
                                    className="btn btn-secondary" 
                                    onClick={handleCloseModal}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Content Modal */}
            {showAddModal && (
                <div 
                    className="modal fade show" 
                    style={{ 
                        display: "block", 
                        backgroundColor: "rgba(0,0,0,0.5)",
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 1050,
                        overflow: "auto"
                    }}
                    onClick={() => setShowAddModal(false)}
                >
                    <div 
                        className="modal-dialog modal-lg" 
                        style={{
                            margin: "1.75rem auto",
                            maxWidth: "90%"
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Add New Legal Content</h5>
                                <button 
                                    type="button" 
                                    className="btn-close" 
                                    onClick={() => setShowAddModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleAddContent}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Title *</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            required
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Content Type *</label>
                                        <select
                                            className="form-select"
                                            required
                                            value={formData.contentType}
                                            onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
                                        >
                                            <option value="BLOG">Blog</option>
                                            <option value="FAQ">FAQ</option>
                                            <option value="WEBINAR">Webinar</option>
                                            <option value="PODCAST">Podcast</option>
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Category</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="e.g., Constitutional Law"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Summary</label>
                                        <textarea
                                            className="form-control"
                                            rows="2"
                                            value={formData.summary}
                                            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                                            placeholder="Brief summary of the content"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Content *</label>
                                        <textarea
                                            className="form-control"
                                            rows="8"
                                            required
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                            placeholder="Full content text"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Tags (comma-separated)</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.tags}
                                            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                            placeholder="e.g., rights, constitution, law"
                                        />
                                    </div>
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={formData.isPublished}
                                            onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                                        />
                                        <label className="form-check-label">
                                            Publish immediately
                                        </label>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button 
                                        type="button" 
                                        className="btn btn-secondary" 
                                        onClick={() => setShowAddModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        <i className="fas fa-save me-2"></i>Save Content
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
        </>
    );
}

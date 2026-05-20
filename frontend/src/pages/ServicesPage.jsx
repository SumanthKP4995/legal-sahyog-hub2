import React, { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import api from "../api/api.js";

export default function ServicesPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const categoryId = searchParams.get("category");

    // Initialize with fallback categories so they show immediately
    const fallbackCategories = [
        { id: 1, name: "Criminal Law", description: "Legal assistance for criminal cases and proceedings", icon: "gavel" },
        { id: 2, name: "Civil Law", description: "Civil disputes, property matters, and contractual issues", icon: "balance-scale" },
        { id: 3, name: "Family Law", description: "Divorce, custody, marriage, and family disputes", icon: "heart" },
        { id: 4, name: "Corporate Law", description: "Business law, company formation, and corporate governance", icon: "building" },
        { id: 5, name: "Property Law", description: "Real estate transactions and property disputes", icon: "home" },
        { id: 6, name: "Tax Law", description: "Income tax, GST, and other tax-related matters", icon: "calculator" },
        { id: 7, name: "Immigration Law", description: "Visa, citizenship, and immigration services", icon: "passport" },
        { id: 8, name: "Intellectual Property", description: "Patents, trademarks, and copyright issues", icon: "lightbulb" },
        { id: 9, name: "Labor Law", description: "Employment disputes and labor rights", icon: "briefcase" },
        { id: 10, name: "Constitutional Law", description: "Fundamental rights and constitutional matters", icon: "flag" }
    ];

    const [categories, setCategories] = useState(fallbackCategories);
    const [services, setServices] = useState([]);
    const [providers, setProviders] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [loading, setLoading] = useState(false);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

    // Filter states
    const [filters, setFilters] = useState({
        search: "",
        category: categoryId || "",
        city: "",
        practiceArea: "",
        minPrice: "",
        maxPrice: "",
        sortBy: "relevance"
    });

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        if (categoryId) {
            setFilters(prev => ({ ...prev, category: categoryId }));
            loadServicesByCategory(categoryId);
        } else {
            setLoading(false);
            setServices([]);
        }
    }, [categoryId]);

    const loadCategories = async () => {
        try {
            setCategoriesLoading(true);
            let res;
            try {
                res = await api.get("/categories");
                console.log("Categories loaded from /categories:", res.data);
            } catch (e) {
                console.log("Trying /public/categories endpoint...");
                try {
                    res = await api.get("/public/categories");
                    console.log("Categories loaded from /public/categories:", res.data);
                } catch (e2) {
                    console.error("Both endpoints failed:", e2);
                    // Use fallback categories on error
                    setCategories(fallbackCategories);
                    if (categoryId) {
                        const category = fallbackCategories.find(c => c.id === parseInt(categoryId));
                        if (category) {
                            setSelectedCategory(category);
                        }
                    }
                    setCategoriesLoading(false);
                    setLoading(false);
                    return;
                }
            }

            const categoriesData = res?.data || [];
            if (categoriesData.length > 0) {
                setCategories(categoriesData);
            } else {
                // If API returns empty array, use fallback
                setCategories(fallbackCategories);
            }

            if (categoryId) {
                const category = (categoriesData.length > 0 ? categoriesData : fallbackCategories).find(c => c.id === parseInt(categoryId));
                if (category) {
                    setSelectedCategory(category);
                }
            }
        } catch (error) {
            console.error("Error loading categories:", error);
            console.error("Error response:", error.response?.data);
            console.error("Error status:", error.response?.status);
            // Use fallback categories on error
            setCategories(fallbackCategories);

            if (categoryId) {
                const category = fallbackCategories.find(c => c.id === parseInt(categoryId));
                if (category) {
                    setSelectedCategory(category);
                }
            }
        } finally {
            setCategoriesLoading(false);
            setLoading(false);
        }
    };


    const loadServicesByCategory = async (catId) => {
        try {
            setLoading(true);
            setServices([]); // Clear previous services
            setProviders([]); // Clear previous providers
            console.log("Loading providers for category:", catId);

            // First try to load providers by category (this is what we want to show)
            try {
                const providersRes = await api.get(`/public/providers/category/${catId}`);
                console.log("Providers API response:", providersRes);
                console.log("Providers loaded:", providersRes.data);

                // Ensure we have an array and handle potential circular references
                let apiProviders = [];
                if (providersRes && providersRes.data) {
                    if (Array.isArray(providersRes.data)) {
                        apiProviders = providersRes.data;
                    } else {
                        // If it's not an array, log error and set empty array
                        console.error("Providers response is not an array:", typeof providersRes.data, providersRes.data);
                        apiProviders = [];
                    }
                }

                if (apiProviders && Array.isArray(apiProviders) && apiProviders.length > 0) {
                    console.log(`Found ${apiProviders.length} providers for category ${catId}`);
                    // Store all providers and apply filters
                    setAllProviders(apiProviders);
                    // Apply filters immediately
                    const filtered = filterProviders(apiProviders);
                    console.log(`After filtering: ${filtered.length} providers`);
                    setProviders(filtered);
                    setServices([]);
                } else {
                    console.log(`No providers found for category ${catId}, trying all verified providers...`);
                    // If no providers for category, try to get all verified providers
                    try {
                        const allProvidersRes = await api.get("/public/providers");
                        console.log("All providers loaded:", allProvidersRes.data);

                        // Ensure we have an array
                        let allProviders = [];
                        if (allProvidersRes.data) {
                            if (Array.isArray(allProvidersRes.data)) {
                                allProviders = allProvidersRes.data;
                            } else {
                                allProviders = [];
                            }
                        }

                        if (allProviders && Array.isArray(allProviders) && allProviders.length > 0) {

                            console.log(`Found ${allProviders.length} total verified providers`);

                            // Find current category properly
                            const currentCategory = categories.find(
                                c => c.id === parseInt(catId)
                            );

                            console.log("Current Category:", currentCategory);

                            let filteredProviders = [];

                            if (currentCategory && currentCategory.name) {

                                const categoryName = currentCategory.name
                                    .toLowerCase()
                                    .replace("law", "")
                                    .trim();

                                filteredProviders = allProviders.filter(provider => {

                                    if (!provider || !provider.practiceArea) {
                                        return false;
                                    }

                                    const practiceArea = provider.practiceArea
                                        .toLowerCase()
                                        .replace("law", "")
                                        .trim();

                                    return (
                                        practiceArea.includes(categoryName) ||
                                        categoryName.includes(practiceArea)
                                    );
                                });
                            }

                            console.log("Filtered Providers:", filteredProviders);

                            // Store original providers
                            setAllProviders(allProviders);

                            // Show only matching providers
                            if (filteredProviders.length > 0) {

                                const filtered = filterProviders(filteredProviders);

                                setProviders(filtered);
                                setServices([]);

                            } else {

                                // No matching providers
                                setProviders([]);
                                setServices([]);
                            }
                        }if (allProviders && Array.isArray(allProviders) && allProviders.length > 0) {

                             console.log(`Found ${allProviders.length} total verified providers`);

                             // Find current category properly
                             const currentCategory = categories.find(
                                 c => c.id === parseInt(catId)
                             );

                             console.log("Current Category:", currentCategory);

                             let filteredProviders = [];

                             if (currentCategory && currentCategory.name) {

                                 const categoryName = currentCategory.name
                                     .toLowerCase()
                                     .replace("law", "")
                                     .trim();

                                 filteredProviders = allProviders.filter(provider => {

                                     if (!provider || !provider.practiceArea) {
                                         return false;
                                     }

                                     const practiceArea = provider.practiceArea
                                         .toLowerCase()
                                         .replace("law", "")
                                         .trim();

                                     return (
                                         practiceArea.includes(categoryName) ||
                                         categoryName.includes(practiceArea)
                                     );
                                 });
                             }

                             console.log("Filtered Providers:", filteredProviders);

                             // Store original providers
                             setAllProviders(allProviders);

                             // Show only matching providers
                             if (filteredProviders.length > 0) {

                                 const filtered = filterProviders(filteredProviders);

                                 setProviders(filtered);
                                 setServices([]);

                             } else {

                                 // No matching providers
                                 setProviders([]);
                                 setServices([]);
                             }
                         }if (allProviders && Array.isArray(allProviders) && allProviders.length > 0) {

                              console.log(`Found ${allProviders.length} total verified providers`);

                              // Find current category properly
                              const currentCategory = categories.find(
                                  c => c.id === parseInt(catId)
                              );

                              console.log("Current Category:", currentCategory);

                              let filteredProviders = [];

                              if (currentCategory && currentCategory.name) {

                                  const categoryName = currentCategory.name
                                      .toLowerCase()
                                      .replace("law", "")
                                      .trim();

                                  filteredProviders = allProviders.filter(provider => {

                                      if (!provider || !provider.practiceArea) {
                                          return false;
                                      }

                                      const practiceArea = provider.practiceArea
                                          .toLowerCase()
                                          .replace("law", "")
                                          .trim();

                                      return (
                                          practiceArea.includes(categoryName) ||
                                          categoryName.includes(practiceArea)
                                      );
                                  });
                              }

                              console.log("Filtered Providers:", filteredProviders);

                              // Store original providers
                              setAllProviders(allProviders);

                              // Show only matching providers
                              if (filteredProviders.length > 0) {

                                  const filtered = filterProviders(filteredProviders);

                                  setProviders(filtered);
                                  setServices([]);

                              } else {

                                  // No matching providers
                                  setProviders([]);
                                  setServices([]);
                              }
                          }if (allProviders && Array.isArray(allProviders) && allProviders.length > 0) {

                               console.log(`Found ${allProviders.length} total verified providers`);

                               // Find current category properly
                               const currentCategory = categories.find(
                                   c => c.id === parseInt(catId)
                               );

                               console.log("Current Category:", currentCategory);

                               let filteredProviders = [];

                               if (currentCategory && currentCategory.name) {

                                   const categoryName = currentCategory.name
                                       .toLowerCase()
                                       .replace("law", "")
                                       .trim();

                                   filteredProviders = allProviders.filter(provider => {

                                       if (!provider || !provider.practiceArea) {
                                           return false;
                                       }

                                       const practiceArea = provider.practiceArea
                                           .toLowerCase()
                                           .replace("law", "")
                                           .trim();

                                       return (
                                           practiceArea.includes(categoryName) ||
                                           categoryName.includes(practiceArea)
                                       );
                                   });
                               }

                               console.log("Filtered Providers:", filteredProviders);

                               // Store original providers
                               setAllProviders(allProviders);

                               // Show only matching providers
                               if (filteredProviders.length > 0) {

                                   const filtered = filterProviders(filteredProviders);

                                   setProviders(filtered);
                                   setServices([]);

                               } else {

                                   // No matching providers
                                   setProviders([]);
                                   setServices([]);
                               }
                           }else {
                            // If no providers at all, try services
                            console.log("No providers found, trying services...");
                            try {
                                const servicesRes = await api.get(`/services/search?categoryId=${catId}`);
                                const apiServices = servicesRes.data || [];
                                if (apiServices && apiServices.length > 0) {
                                    const filtered = filterServices(apiServices);
                                    setServices(filtered);
                                    setProviders([]);
                                } else {
                                    setServices([]);
                                    setProviders([]);
                                }
                            } catch (servicesError) {
                                console.error("Services API failed:", servicesError);
                                setServices([]);
                                setProviders([]);
                            }
                        }
                    } catch (allProvidersError) {
                        console.error("All providers API failed:", allProvidersError);
                        setServices([]);
                        setProviders([]);
                    }
                }
            } catch (apiError) {
                console.error("Providers API failed:", apiError);
                console.error("Error details:", apiError.response?.data || apiError.message);
                // Fallback to services
                try {
                    const servicesRes = await api.get(`/services/search?categoryId=${catId}`);
                    const apiServices = servicesRes.data || [];
                    if (apiServices && apiServices.length > 0) {
                        const filtered = filterServices(apiServices);
                        setServices(filtered);
                        setProviders([]);
                    } else {
                        setServices([]);
                        setProviders([]);
                    }
                } catch (servicesError) {
                    console.error("Services API also failed:", servicesError);
                    setServices([]);
                    setProviders([]);
                }
            }
        } catch (error) {
            console.error("Error loading by category:", error);
            setServices([]);
            setProviders([]);
        } finally {
            setLoading(false);
        }
    };

    const filterProviders = (providersList) => {
        if (!providersList || !Array.isArray(providersList) || providersList.length === 0) {
            return [];
        }

        let filtered = [...providersList];

        // Filter by search keyword
        if (filters.search && filters.search.trim() !== "") {
            const searchLower = filters.search.toLowerCase().trim();

            filtered = filtered.filter((provider) => {

                const name =
                    `${provider.firstName || ""} ${provider.lastName || ""}`.toLowerCase();

                const practiceArea =
                    (provider.practiceArea || "").toLowerCase();

                const bio =
                    (provider.bio || "").toLowerCase();

                return (
                    name.includes(searchLower) ||
                    practiceArea.includes(searchLower) ||
                    bio.includes(searchLower)
                );
            });
        }

        // Filter by city
        if (filters.city && filters.city.trim() !== "") {

            const cityLower = filters.city.toLowerCase().trim();

            filtered = filtered.filter((provider) => {

                const providerCity =
                    (provider.city || "").toLowerCase();

                return providerCity.includes(cityLower);
            });
        }

        // Filter by practice area
        if (filters.practiceArea && filters.practiceArea.trim() !== "") {

            const practiceLower =
                filters.practiceArea.toLowerCase().trim();

            filtered = filtered.filter((provider) => {

                const providerPractice =
                    (provider.practiceArea || "").toLowerCase();

                return providerPractice.includes(practiceLower);
            });
        }

        // Filter by price range
        if (filters.minPrice && filters.minPrice.trim() !== "") {

            const minPrice = parseFloat(filters.minPrice);

            if (!isNaN(minPrice)) {

                filtered = filtered.filter((provider) => {

                    const fee =
                        parseFloat(provider.consultationFee) || 0;

                    return fee >= minPrice;
                });
            }
        }

        if (filters.maxPrice && filters.maxPrice.trim() !== "") {

            const maxPrice = parseFloat(filters.maxPrice);

            if (!isNaN(maxPrice)) {

                filtered = filtered.filter((provider) => {

                    const fee =
                        parseFloat(provider.consultationFee) || 0;

                    return fee <= maxPrice;
                });
            }
        }

        // Sort providers
        if (filters.sortBy === "price-low") {

            filtered.sort((a, b) => {

                const feeA =
                    parseFloat(a.consultationFee) || 0;

                const feeB =
                    parseFloat(b.consultationFee) || 0;

                return feeA - feeB;
            });

        } else if (filters.sortBy === "price-high") {

            filtered.sort((a, b) => {

                const feeA =
                    parseFloat(a.consultationFee) || 0;

                const feeB =
                    parseFloat(b.consultationFee) || 0;

                return feeB - feeA;
            });
        }

        return filtered;
    };
    const filterServices = (servicesList) => {
        if (!servicesList || !Array.isArray(servicesList) || servicesList.length === 0) {
            return [];
        }

        let filtered = [...servicesList];

        // Filter by search keyword
        if (filters.search && filters.search.trim() !== "") {
            const searchLower = filters.search.toLowerCase().trim();
            filtered = filtered.filter(service => {
                const title = (service.title || service.name || "").toLowerCase();
                const description = (service.description || "").toLowerCase();
                return title.includes(searchLower) || description.includes(searchLower);
            });
        }

        // Filter by city
        if (filters.city && filters.city.trim() !== "") {
            const cityLower = filters.city.toLowerCase().trim();
            filtered = filtered.filter(service => {
                const providerCity = (service.provider?.city || "").toLowerCase();
                return providerCity.includes(cityLower);
            });
        }

        // Filter by practice area
        if (filters.practiceArea && filters.practiceArea.trim() !== "") {
            const practiceLower = filters.practiceArea.toLowerCase().trim();
            filtered = filtered.filter(service => {
                const providerPractice = (service.provider?.practiceArea || "").toLowerCase();
                const categoryName = (service.category?.name || "").toLowerCase();
                return providerPractice.includes(practiceLower) || categoryName.includes(practiceLower);
            });
        }

        // Filter by price range
        if (filters.minPrice && filters.minPrice.trim() !== "") {
            const minPrice = parseFloat(filters.minPrice);
            if (!isNaN(minPrice)) {
                filtered = filtered.filter(service => {
                    const price = parseFloat(service.price) || 0;
                    return price >= minPrice;
                });
            }
        }
        if (filters.maxPrice && filters.maxPrice.trim() !== "") {
            const maxPrice = parseFloat(filters.maxPrice);
            if (!isNaN(maxPrice)) {
                filtered = filtered.filter(service => {
                    const price = parseFloat(service.price) || 0;
                    return price <= maxPrice;
                });
            }
        }

        // Sort services
        if (filters.sortBy === "price-low") {
            filtered.sort((a, b) => {
                const priceA = parseFloat(a.price) || 0;
                const priceB = parseFloat(b.price) || 0;
                return priceA - priceB;
            });
        } else if (filters.sortBy === "price-high") {
            filtered.sort((a, b) => {
                const priceA = parseFloat(a.price) || 0;
                const priceB = parseFloat(b.price) || 0;
                return priceB - priceA;
            });
        }

        return filtered;
    };

    const loadAllServices = async () => {
        try {
            setLoading(true);
            setServices([]); // Clear previous services
            console.log("Loading all services...");

            // Try API first
            try {
                const res = await api.get("/services");
                console.log("All services loaded:", res.data);
                const apiServices = res.data || [];

                if (apiServices.length > 0) {
                    setAllServices(apiServices);
                    const filtered = filterServices(apiServices);
                    setServices(filtered);
                } else {
                    setServices([]);
                }
            } catch (apiError) {
                console.error("API failed:", apiError);
                setServices([]);
            }
        } catch (error) {
            console.error("Error loading all services:", error);
            setServices([]);
        } finally {
            setLoading(false);
        }
    };

    // Store original unfiltered data
    const [allProviders, setAllProviders] = useState([]);
    const [allServices, setAllServices] = useState([]);

    const applyFilters = async () => {
        try {
            setLoading(true);

            // Determine which category to use
            const activeCategoryId = filters.category || categoryId;

            // If we have existing data, filter it. Otherwise, reload from API
            if (allProviders.length > 0) {
                const filtered = filterProviders(allProviders);
                setProviders(filtered);
                setServices([]);
            } else if (allServices.length > 0) {
                const filtered = filterServices(allServices);
                setServices(filtered);
                setProviders([]);
            } else {
                // No existing data, reload from API
                if (activeCategoryId) {
                    try {
                        const providersRes = await api.get(`/public/providers/category/${activeCategoryId}`);
                        const apiProviders = providersRes.data || [];
                        if (apiProviders.length > 0) {
                            setAllProviders(apiProviders);
                            const filtered = filterProviders(apiProviders);
                            setProviders(filtered);
                            setServices([]);
                        } else {
                            // Fallback to services
                            const servicesRes = await api.get(`/services/search?categoryId=${activeCategoryId}`);
                            const apiServices = servicesRes.data || [];
                            if (apiServices.length > 0) {
                                setAllServices(apiServices);
                                const filtered = filterServices(apiServices);
                                setServices(filtered);
                            }
                            setProviders([]);
                        }
                    } catch (error) {
                        console.error("Error loading providers/services:", error);
                        setProviders([]);
                        setServices([]);
                    }
                } else {
                    // No category selected, try to load all providers or services
                    try {
                        const providersRes = await api.get("/public/providers");
                        const apiProviders = providersRes.data || [];
                        if (apiProviders.length > 0) {
                            setAllProviders(apiProviders);
                            const filtered = filterProviders(apiProviders);
                            setProviders(filtered);
                            setServices([]);
                        } else {
                            // Fallback to services
                            const servicesRes = await api.get("/services");
                            const apiServices = servicesRes.data || [];
                            if (apiServices.length > 0) {
                                setAllServices(apiServices);
                                const filtered = filterServices(apiServices);
                                setServices(filtered);
                            }
                            setProviders([]);
                        }
                    } catch (error) {
                        console.error("Error loading providers/services:", error);
                        setProviders([]);
                        setServices([]);
                    }
                }
            }
        } catch (error) {
            console.error("Error applying filters:", error);
            setServices([]);
            setProviders([]);
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        const clearedFilters = {
            search: "",
            category: categoryId || "",
            city: "",
            practiceArea: "",
            minPrice: "",
            maxPrice: "",
            sortBy: "relevance"
        };
        setFilters(clearedFilters);
        setProviders([]);

        // Reload services/providers based on current category
        if (categoryId) {
            loadServicesByCategory(categoryId);
        } else {
            loadAllServices();
        }
    };

    const handleFilterChange = (e) => {
        const newFilters = {
            ...filters,
            [e.target.name]: e.target.value
        };
        setFilters(newFilters);

        // If category is changed, reload services for that category
        if (e.target.name === "category" && e.target.value) {
            loadServicesByCategory(e.target.value);
        }
    };

    const getCategoryIcon = (categoryName) => {
        const iconMap = {
            "Criminal Law": "gavel",
            "Civil Law": "balance-scale",
            "Family Law": "heart",
            "Corporate Law": "building",
            "Property Law": "home",
            "Tax Law": "calculator",
            "Immigration Law": "passport",
            "Intellectual Property": "lightbulb",
            "Labor Law": "briefcase",
            "Constitutional Law": "flag"
        };
        return iconMap[categoryName] || "gavel";
    };

    // Show categories grid when no category is selected
    if (!categoryId) {
    return (
        <div className="container-fluid" style={{ marginTop: "80px", padding: "40px 0" }}>
            <div className="container">
                <div className="row mb-5">
                    <div className="col-lg-8 mx-auto text-center">
                        <h1 className="display-4 fw-bold text-primary mb-3">Our Legal Services</h1>
                        <p className="lead text-muted">Professional legal assistance across various practice areas</p>
                    </div>
                </div>

                    <div className="row g-4 mb-5">
                        {categoriesLoading ? (
                            <div className="col-12 text-center py-5">
                                <div className="spinner-border text-primary mb-3" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="text-muted">Loading categories...</p>
                            </div>
                        ) : categories.length > 0 ? (
                            categories.map((category) => (
                                <div key={category.id} className="col-md-4 col-lg-3">
                                    <div className="card h-100 shadow-sm border-0" style={{ transition: "transform 0.3s, box-shadow 0.3s" }}
                                         onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)"; }}
                                         onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)"; }}>
                                        <div className="card-body p-4 text-center">
                                            <div className="mb-3">
                                                <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                                                     style={{ width: "80px", height: "80px" }}>
                                                    <i className={`fas fa-${getCategoryIcon(category.name)}`} style={{ fontSize: "2.5rem" }}></i>
                                                </div>
                                            </div>
                                            <h5 className="card-title fw-bold mb-3">{category.name}</h5>
                                            <p className="card-text text-muted small mb-4">{category.description || "Professional legal services"}</p>
                                            <Link to={`/services?category=${category.id}`} className="btn btn-outline-primary btn-sm">
                                                View Services
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-12 text-center py-5">
                                <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                                <h4 className="text-muted">No categories available</h4>
                                <p className="text-muted">Please check your connection or try again later.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Show services list with filters when category is selected
    return (
        <div className="container-fluid" style={{ marginTop: "80px", padding: "20px 0", backgroundColor: "#f8f9fa", minHeight: "calc(100vh - 80px)" }}>
            <div className="container">
                    <div className="row">
                    {/* Filters Sidebar */}
                    <div className="col-lg-3 mb-4">
                        <div className="card shadow-lg border-0" style={{ borderRadius: "16px", position: "sticky", top: "100px", backgroundColor: "#ffffff" }}>
                            <div className="card-header text-white" style={{
                                borderRadius: "16px 16px 0 0",
                                border: "none",
                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                            }}>
                                <h5 className="mb-0"><i className="fas fa-filter me-2"></i>Filters</h5>
                            </div>
                            <div className="card-body p-3" style={{ backgroundColor: "#ffffff" }}>
                                <div className="mb-3">
                                    <label className="form-label">Search</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="search"
                                        placeholder="Search services..."
                                        value={filters.search}
                                        onChange={handleFilterChange}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                applyFilters();
                                            }
                                        }}
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Category</label>
                                    <select
                                        className="form-select"
                                        name="category"
                                        value={filters.category}
                                        onChange={handleFilterChange}
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">City</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="city"
                                        placeholder="Enter city..."
                                        value={filters.city}
                                        onChange={handleFilterChange}
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Practice Area</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="practiceArea"
                                        placeholder="e.g., Criminal Law"
                                        value={filters.practiceArea}
                                        onChange={handleFilterChange}
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Price Range (₹)</label>
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <input
                                                type="number"
                                                className="form-control"
                                                name="minPrice"
                                                placeholder="Min"
                                                value={filters.minPrice}
                                                onChange={handleFilterChange}
                                            />
                                        </div>
                                        <div className="col-6">
                                            <input
                                                type="number"
                                                className="form-control"
                                                name="maxPrice"
                                                placeholder="Max"
                                                value={filters.maxPrice}
                                                onChange={handleFilterChange}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Sort By</label>
                                    <select
                                        className="form-select"
                                        name="sortBy"
                                        value={filters.sortBy}
                                        onChange={handleFilterChange}
                                    >
                                        <option value="relevance">Relevance</option>
                                        <option value="price-low">Price: Low to High</option>
                                        <option value="price-high">Price: High to Low</option>
                                    </select>
                                </div>

                                <div className="d-grid gap-2 mt-4">
                                    <button
                                        className="btn btn-primary"
                                        onClick={applyFilters}
                                        style={{ borderRadius: "8px" }}
                                    >
                                        <i className="fas fa-search me-2"></i>Apply Filters
                                    </button>
                                    <button
                                        className="btn btn-outline-secondary"
                                        onClick={clearFilters}
                                        style={{ borderRadius: "8px" }}
                                    >
                                        <i className="fas fa-times me-2"></i>Clear Filters
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Services Content */}
                    <div className="col-lg-9">
                        <div className="mb-4 p-4" style={{ backgroundColor: "#ffffff", borderRadius: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                            <Link to="/services" className="btn btn-outline-secondary btn-sm mb-3" style={{ borderRadius: "8px" }}>
                                <i className="fas fa-arrow-left me-2"></i>Back to Categories
                            </Link>
                            <div className="d-flex justify-content-between align-items-center">
                                {selectedCategory && (
                                    <div>
                                        <h2 className="text-primary mb-1 fw-bold" style={{ color: "#667eea" }}>{selectedCategory.name}</h2>
                                        <p className="text-muted mb-0">{selectedCategory.description}</p>
                                    </div>
                                )}
                                <div className="btn-group shadow-sm" role="group" style={{ borderRadius: "8px" }}>
                                    <button
                                        type="button"
                                        className={`btn ${viewMode === "grid" ? "btn-primary" : "btn-outline-primary"}`}
                                        onClick={() => setViewMode("grid")}
                                        style={{ borderRadius: "8px 0 0 8px" }}
                                    >
                                        <i className="fas fa-th"></i>
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn ${viewMode === "list" ? "btn-primary" : "btn-outline-primary"}`}
                                        onClick={() => setViewMode("list")}
                                        style={{ borderRadius: "0 8px 8px 0" }}
                                    >
                                        <i className="fas fa-list"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="text-center py-5">
                                <div className="spinner-border text-primary mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="text-muted">Loading services...</p>
                            </div>
                        ) : providers.length > 0 ? (
                            <>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div>
                                        <p className="text-muted mb-1">
                                            <i className="fas fa-list me-2"></i>
                                            Found {providers.length} provider{providers.length !== 1 ? 's' : ''}
                                        </p>
                                        {(filters.search || filters.city || filters.practiceArea || filters.minPrice || filters.maxPrice) && (
                                            <small className="text-primary">
                                                <i className="fas fa-filter me-1"></i>Filters applied
                                            </small>
                                        )}
                                    </div>
                                </div>
                                <div className={viewMode === "grid" ? "row g-4" : ""}>
                                {providers && Array.isArray(providers) && providers.length > 0 && providers.map((provider) => (
                                    viewMode === "grid" ? (
                                        <div key={provider.id} className="col-md-6 col-lg-4">
                                            <div className="card h-100 shadow-sm border-0 overflow-hidden"
                                                 style={{
                                                     cursor: "pointer",
                                                     transition: "all 0.3s ease",
                                                     borderRadius: "12px"
                                                 }}
                                                 onClick={() => navigate(`/provider/${provider.id}`)}
                                                 onMouseEnter={(e) => {
                                                     e.currentTarget.style.transform = "translateY(-8px)";
                                                     e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                                                 }}
                                                 onMouseLeave={(e) => {
                                                     e.currentTarget.style.transform = "translateY(0)";
                                                     e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                                                 }}>
                                                <div className="card-body p-4">
                                                    <div className="d-flex align-items-start justify-content-between mb-3">
                                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                                             style={{ width: "60px", height: "60px", fontSize: "1.5rem" }}>
                                                            <i className="fas fa-user-tie"></i>
                                                        </div>
                                                        {provider.verificationStatus === "VERIFIED" && (
                                                            <span className="badge bg-success">Verified</span>
                                                        )}
                                                    </div>
                                                    <h5 className="card-title fw-bold mb-2" style={{ fontSize: "1.1rem", lineHeight: "1.4" }}>
                                                        {provider.firstName} {provider.lastName}
                                                    </h5>
                                                    {provider.practiceArea && (
                                                        <p className="text-primary small mb-2 fw-semibold">
                                                            <i className="fas fa-briefcase me-1"></i>
                                                            {provider.practiceArea}
                                                        </p>
                                                    )}
                                                    {provider.bio && (
                                                        <p className="card-text text-muted small mb-3" style={{
                                                            fontSize: "0.9rem",
                                                            lineHeight: "1.6",
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden"
                                                        }}>
                                                            {provider.bio}
                                                        </p>
                                                    )}
                                                    <div className="mb-3">
                                                        {provider.city && (
                                                            <div className="d-flex align-items-center mb-2">
                                                                <i className="fas fa-map-marker-alt text-primary me-2"></i>
                                                                <small className="text-muted">{provider.city}{provider.state ? `, ${provider.state}` : ''}</small>
                                                            </div>
                                                        )}
                                                        {provider.experienceYears && (
                                                            <div className="d-flex align-items-center mb-2">
                                                                <i className="fas fa-calendar-alt text-primary me-2"></i>
                                                                <small className="text-muted">{provider.experienceYears}+ years experience</small>
                                                            </div>
                                                        )}
                                                        {provider.rating && provider.rating > 0 && (
                                                            <div className="d-flex align-items-center">
                                                                <i className="fas fa-star text-warning me-2"></i>
                                                                <small className="text-muted fw-bold">{provider.rating.toFixed(1)}</small>
                                                                {provider.totalSessions > 0 && (
                                                                    <small className="text-muted ms-2">({provider.totalSessions} sessions)</small>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                                                        <button
                                                            className="btn btn-primary btn-sm px-3"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/provider/${provider.id}`);
                                                            }}
                                                            style={{ borderRadius: "8px" }}
                                                        >
                                                            <i className="fas fa-eye me-1"></i>View Profile
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div key={provider.id} className="card mb-3 shadow-sm border-0 overflow-hidden"
                                             style={{
                                                 cursor: "pointer",
                                                 borderRadius: "12px",
                                                 transition: "all 0.3s ease"
                                             }}
                                             onClick={() => navigate(`/provider/${provider.id}`)}
                                             onMouseEnter={(e) => {
                                                 e.currentTarget.style.transform = "translateX(5px)";
                                                 e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                                             }}
                                             onMouseLeave={(e) => {
                                                 e.currentTarget.style.transform = "translateX(0)";
                                                 e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                                             }}>
                                            <div className="card-body p-4">
                                                <div className="row align-items-center">
                                                    <div className="col-md-8">
                                                        <div className="d-flex align-items-start mb-2">
                                                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                                                                 style={{ width: "60px", height: "60px", fontSize: "1.5rem", flexShrink: 0 }}>
                                                                <i className="fas fa-user-tie"></i>
                                                            </div>
                                                            <div className="flex-grow-1">
                                                                <div className="d-flex align-items-center mb-2">
                                                                    <h5 className="card-title fw-bold mb-0 me-2">{provider.firstName} {provider.lastName}</h5>
                                                                    {provider.verificationStatus === "VERIFIED" && (
                                                                        <span className="badge bg-success ms-2">Verified</span>
                                                                    )}
                                                                </div>
                                                                {provider.practiceArea && (
                                                                    <p className="text-primary mb-2 fw-semibold">
                                                                        <i className="fas fa-briefcase me-1"></i>
                                                                        {provider.practiceArea}
                                                                    </p>
                                                                )}
                                                                {provider.bio && (
                                                                    <p className="text-muted mb-2" style={{
                                                                        fontSize: "0.95rem",
                                                                        lineHeight: "1.6",
                                                                        display: "-webkit-box",
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: "vertical",
                                                                        overflow: "hidden"
                                                                    }}>
                                                                        {provider.bio}
                                                                    </p>
                                                                )}
                                                                <div className="d-flex align-items-center flex-wrap gap-3">
                                                                    {provider.city && (
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-map-marker-alt me-1"></i>
                                                                            {provider.city}{provider.state ? `, ${provider.state}` : ''}
                                                                        </small>
                                                                    )}
                                                                    {provider.experienceYears && (
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-calendar-alt me-1"></i>
                                                                            {provider.experienceYears}+ years
                                                                        </small>
                                                                    )}
                                                                    {provider.rating && provider.rating > 0 && (
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-star text-warning me-1"></i>
                                                                            {provider.rating.toFixed(1)}
                                                                        </small>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-md-4 text-end">
                                                        <button
                                                            className="btn btn-primary w-100"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/provider/${provider.id}`);
                                                            }}
                                                            style={{ borderRadius: "8px" }}
                                                        >
                                                            <i className="fas fa-eye me-2"></i>View Profile
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                ))}
                                </div>
                            </>
                        ) : services.length > 0 ? (
                            <>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div>
                                        <p className="text-muted mb-1">
                                            <i className="fas fa-list me-2"></i>
                                            Found {services.length} service{services.length !== 1 ? 's' : ''}
                                        </p>
                                        {(filters.search || filters.city || filters.practiceArea || filters.minPrice || filters.maxPrice) && (
                                            <small className="text-primary">
                                                <i className="fas fa-filter me-1"></i>Filters applied
                                            </small>
                                        )}
                                    </div>
                                </div>
                                <div className={viewMode === "grid" ? "row g-4" : ""}>
                                {/* Display Services (fallback) */}
                                {services && Array.isArray(services) && services.length > 0 && services.map((service) => (
                                    viewMode === "grid" ? (
                                        <div key={provider.id} className="col-md-6 col-lg-4">
                                            <div className="card h-100 shadow-sm border-0 overflow-hidden"
                                                 style={{
                                                     cursor: "pointer",
                                                     transition: "all 0.3s ease",
                                                     borderRadius: "12px"
                                                 }}
                                                 onClick={() => navigate(`/provider/${provider.id}`)}
                                                 onMouseEnter={(e) => {
                                                     e.currentTarget.style.transform = "translateY(-8px)";
                                                     e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                                                 }}
                                                 onMouseLeave={(e) => {
                                                     e.currentTarget.style.transform = "translateY(0)";
                                                     e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                                                 }}>
                                                <div className="card-body p-4">
                                                    <div className="d-flex align-items-start justify-content-between mb-3">
                                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                                             style={{ width: "60px", height: "60px", fontSize: "1.5rem" }}>
                                                            <i className="fas fa-user-tie"></i>
                                                        </div>
                                                        {provider.verificationStatus === "VERIFIED" && (
                                                            <span className="badge bg-success">Verified</span>
                                                        )}
                                                    </div>
                                                    <h5 className="card-title fw-bold mb-2" style={{ fontSize: "1.1rem", lineHeight: "1.4" }}>
                                                        {provider.firstName} {provider.lastName}
                                                    </h5>
                                                    {provider.practiceArea && (
                                                        <p className="text-primary small mb-2 fw-semibold">
                                                            <i className="fas fa-briefcase me-1"></i>
                                                            {provider.practiceArea}
                                                        </p>
                                                    )}
                                                    {provider.bio && (
                                                        <p className="card-text text-muted small mb-3" style={{
                                                            fontSize: "0.9rem",
                                                            lineHeight: "1.6",
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden"
                                                        }}>
                                                            {provider.bio}
                                                        </p>
                                                    )}
                                                    <div className="mb-3">
                                                        {provider.city && (
                                                            <div className="d-flex align-items-center mb-2">
                                                                <i className="fas fa-map-marker-alt text-primary me-2"></i>
                                                                <small className="text-muted">{provider.city}{provider.state ? `, ${provider.state}` : ''}</small>
                                                            </div>
                                                        )}
                                                        {provider.experienceYears && (
                                                            <div className="d-flex align-items-center mb-2">
                                                                <i className="fas fa-calendar-alt text-primary me-2"></i>
                                                                <small className="text-muted">{provider.experienceYears}+ years experience</small>
                                                            </div>
                                                        )}
                                                        {provider.rating && provider.rating > 0 && (
                                                            <div className="d-flex align-items-center">
                                                                <i className="fas fa-star text-warning me-2"></i>
                                                                <small className="text-muted fw-bold">{provider.rating.toFixed(1)}</small>
                                                                {provider.totalSessions > 0 && (
                                                                    <small className="text-muted ms-2">({provider.totalSessions} sessions)</small>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                                                        <button
                                                            className="btn btn-primary btn-sm px-3"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/provider/${provider.id}`);
                                                            }}
                                                            style={{ borderRadius: "8px" }}
                                                        >
                                                            <i className="fas fa-eye me-1"></i>View Profile
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div key={provider.id} className="card mb-3 shadow-sm border-0 overflow-hidden"
                                             style={{
                                                 cursor: "pointer",
                                                 borderRadius: "12px",
                                                 transition: "all 0.3s ease"
                                             }}
                                             onClick={() => navigate(`/provider/${provider.id}`)}
                                             onMouseEnter={(e) => {
                                                 e.currentTarget.style.transform = "translateX(5px)";
                                                 e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                                             }}
                                             onMouseLeave={(e) => {
                                                 e.currentTarget.style.transform = "translateX(0)";
                                                 e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                                             }}>
                                            <div className="card-body p-4">
                                                <div className="row align-items-center">
                                                    <div className="col-md-8">
                                                        <div className="d-flex align-items-start mb-2">
                                                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                                                                 style={{ width: "60px", height: "60px", fontSize: "1.5rem", flexShrink: 0 }}>
                                                                <i className="fas fa-user-tie"></i>
                                                            </div>
                                                            <div className="flex-grow-1">
                                                                <div className="d-flex align-items-center mb-2">
                                                                    <h5 className="card-title fw-bold mb-0 me-2">{provider.firstName} {provider.lastName}</h5>
                                                                    {provider.verificationStatus === "VERIFIED" && (
                                                                        <span className="badge bg-success ms-2">Verified</span>
                                                                    )}
                                                                </div>
                                                                {provider.practiceArea && (
                                                                    <p className="text-primary mb-2 fw-semibold">
                                                                        <i className="fas fa-briefcase me-1"></i>
                                                                        {provider.practiceArea}
                                                                    </p>
                                                                )}
                                                                {provider.bio && (
                                                                    <p className="text-muted mb-2" style={{
                                                                        fontSize: "0.95rem",
                                                                        lineHeight: "1.6",
                                                                        display: "-webkit-box",
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: "vertical",
                                                                        overflow: "hidden"
                                                                    }}>
                                                                        {provider.bio}
                                                                    </p>
                                                                )}
                                                                <div className="d-flex align-items-center flex-wrap gap-3">
                                                                    {provider.city && (
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-map-marker-alt me-1"></i>
                                                                            {provider.city}{provider.state ? `, ${provider.state}` : ''}
                                                                        </small>
                                                                    )}
                                                                    {provider.experienceYears && (
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-calendar-alt me-1"></i>
                                                                            {provider.experienceYears}+ years
                                                                        </small>
                                                                    )}
                                                                    {provider.rating && provider.rating > 0 && (
                                                                        <small className="text-muted">
                                                                            <i className="fas fa-star text-warning me-1"></i>
                                                                            {provider.rating.toFixed(1)}
                                                                        </small>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-md-4 text-end">
                                                        <button
                                                            className="btn btn-primary w-100"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigate(`/provider/${provider.id}`);
                                                            }}
                                                            style={{ borderRadius: "8px" }}
                                                        >
                                                            <i className="fas fa-eye me-2"></i>View Profile
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                ))}
                                {/* Display Services (fallback) */}
                                {services && Array.isArray(services) && services.length > 0 && services.map((service) => (
                                        viewMode === "grid" ? (
                                    <div key={service.id} className="col-md-6 col-lg-4">
                                                <div className="card h-100 shadow-sm border-0 overflow-hidden"
                                                     style={{
                                                         cursor: "pointer",
                                                         transition: "all 0.3s ease",
                                                         borderRadius: "12px"
                                                     }}
                                                     onClick={() => navigate(`/service/${service.id}`)}
                                                     onMouseEnter={(e) => {
                                                         e.currentTarget.style.transform = "translateY(-8px)";
                                                         e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                                                     }}
                                                     onMouseLeave={(e) => {
                                                         e.currentTarget.style.transform = "translateY(0)";
                                                         e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                                                     }}>
                                                    <div className="card-body p-4">
                                                        <div className="d-flex align-items-start justify-content-between mb-3">
                                                            <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center"
                                                                 style={{ width: "50px", height: "50px" }}>
                                                                <i className="fas fa-gavel text-primary"></i>
                                                            </div>
                                                            {service.isAvailable ? (
                                                                <span className="badge bg-success">Available</span>
                                                            ) : (
                                                                <span className="badge bg-secondary">Unavailable</span>
                                                            )}
                                                        </div>
                                                        <h5 className="card-title fw-bold mb-2" style={{ fontSize: "1.1rem", lineHeight: "1.4" }}>
                                                            {service.title || service.name}
                                                        </h5>
                                                        <p className="card-text text-muted small mb-3" style={{
                                                            fontSize: "0.9rem",
                                                            lineHeight: "1.6",
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 3,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden"
                                                        }}>
                                                            {service.description || "Professional legal service"}
                                                        </p>
                                                        {service.provider && (
                                                            <div className="d-flex align-items-center mb-3">
                                                                <div className="bg-light rounded-circle d-flex align-items-center justify-content-center me-2"
                                                                     style={{ width: "32px", height: "32px" }}>
                                                                    <i className="fas fa-user text-primary" style={{ fontSize: "0.8rem" }}></i>
                                                                </div>
                                                                <div>
                                                                    <small className="text-muted d-block" style={{ fontSize: "0.75rem" }}>Provider</small>
                                                                    <small className="fw-semibold">{service.provider.firstName} {service.provider.lastName}</small>
                                                                </div>
                                                            </div>
                                                        )}
                                                        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                                                            <div>
                                                                <small className="text-muted d-block" style={{ fontSize: "0.75rem" }}>Price</small>
                                                                <span className="text-primary fw-bold fs-5">₹{service.price || 0}</span>
                                                            </div>
                                                            <button
                                                                className="btn btn-primary btn-sm px-3"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    navigate(`/service/${service.id}`);
                                                                }}
                                                                style={{ borderRadius: "8px" }}
                                                            >
                                                                <i className="fas fa-eye me-1"></i>View
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div key={service.id} className="card mb-3 shadow-sm border-0 overflow-hidden"
                                                 style={{
                                                     cursor: "pointer",
                                                     borderRadius: "12px",
                                                     transition: "all 0.3s ease"
                                                 }}
                                                 onClick={() => navigate(`/service/${service.id}`)}
                                                 onMouseEnter={(e) => {
                                                     e.currentTarget.style.transform = "translateX(5px)";
                                                     e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.12)";
                                                 }}
                                                 onMouseLeave={(e) => {
                                                     e.currentTarget.style.transform = "translateX(0)";
                                                     e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                                                 }}>
                                                <div className="card-body p-4">
                                                    <div className="row align-items-center">
                                                        <div className="col-md-8">
                                                            <div className="d-flex align-items-start mb-2">
                                                                <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3"
                                                                     style={{ width: "50px", height: "50px", flexShrink: 0 }}>
                                                                    <i className="fas fa-gavel text-primary"></i>
                                                                </div>
                                                                <div className="flex-grow-1">
                                                                    <div className="d-flex align-items-center mb-2">
                                                                        <h5 className="card-title fw-bold mb-0 me-2">{service.title || service.name}</h5>
                                                                        {service.isAvailable ? (
                                                                            <span className="badge bg-success ms-2">Available</span>
                                                                        ) : (
                                                                            <span className="badge bg-secondary ms-2">Unavailable</span>
                                                                        )}
                                                                    </div>
                                                                    <p className="text-muted mb-2" style={{
                                                                        fontSize: "0.95rem",
                                                                        lineHeight: "1.6",
                                                                        display: "-webkit-box",
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: "vertical",
                                                                        overflow: "hidden"
                                                                    }}>
                                                                        {service.description || "Professional legal service"}
                                                                    </p>
                                                                    {service.provider && (
                                                                        <div className="d-flex align-items-center flex-wrap gap-3">
                                                                            <small className="text-muted">
                                                                                <i className="fas fa-user me-1"></i>
                                                                                {service.provider.firstName} {service.provider.lastName}
                                                                            </small>
                                                                            {service.provider.city && (
                                                                                <small className="text-muted">
                                                                                    <i className="fas fa-map-marker-alt me-1"></i>
                                                                                    {service.provider.city}
                                                                                </small>
                                                                            )}
                                                                            {service.durationMinutes && (
                                                                                <small className="text-muted">
                                                                                    <i className="fas fa-clock me-1"></i>
                                                                                    {service.durationMinutes} min
                                                                                </small>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4 text-end">
                                                            <div className="mb-3">
                                                                <small className="text-muted d-block" style={{ fontSize: "0.75rem" }}>Price</small>
                                                                <h4 className="text-primary mb-0 fw-bold">₹{service.price || 0}</h4>
                                                            </div>
                                                            <button
                                                                className="btn btn-primary w-100"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    navigate(`/service/${service.id}`);
                                                                }}
                                                                style={{ borderRadius: "8px" }}
                                                            >
                                                                <i className="fas fa-eye me-2"></i>View Details
                                                            </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                        )
                                ))}
                            </div>
                            </>
                        ) : (
                            <div className="text-center py-5">
                                <i className="fas fa-search fa-3x text-muted mb-3"></i>
                                <h4 className="text-muted">No providers found</h4>
                                <p className="text-muted">Try adjusting your filters or check back later.</p>
                                <button className="btn btn-primary" onClick={clearFilters} style={{ borderRadius: "8px" }}>
                                    <i className="fas fa-redo me-2"></i>Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

import React from 'react';

const PaginationControls = ({ currentPage, totalPages, onPageChange, itemsPerPage, onItemsPerPageChange }) => {
    // Only show the items per page dropdown if it's relevant (e.g., more than one page)
    const showDropdown = totalPages > 1 || (totalPages === 1 && itemsPerPage < 100);

    return (
        <div className="pagination-controls">
            <div className="pagination-buttons">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                >
                    &laquo; Previous
                </button>
                <span>
                    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                </span>
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="pagination-btn"
                >
                    Next &raquo;
                </button>
            </div>
            
            {showDropdown && (
                <div className="items-per-page">
                    <label htmlFor="items-per-page-select">Items per page:</label>
                    <select
                        id="items-per-page-select"
                        value={itemsPerPage}
                        onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                        className="items-per-page-select"
                    >
                        {[5, 10, 20, 50].map(n => (
                            <option key={n} value={n}>{n}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
};

export default PaginationControls;
import React, { useState, useEffect } from 'react';
import { claimsAPI, authAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminClaimsPage() {
  const [claims, setClaimsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [staff, setStaff] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetchClaims();
    fetchStaff();
  }, []);

  const fetchClaims = async () => {
    try {
      const response = await claimsAPI.getAllClaims();
      setClaimsData(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch claims');
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await authAPI.getAllUsers();
      setStaff(response.data.filter(u => u.role !== 'client'));
    } catch (error) {
      console.error('Failed to fetch staff');
    }
  };

  const handleStatusChange = async (claimId, newStatus) => {
    try {
      await claimsAPI.updateStatus(claimId, newStatus);
      toast.success('Claim status updated');
      fetchClaims();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleAssign = async (claimId, assigneeId) => {
    try {
      await claimsAPI.assignClaim(claimId, assigneeId);
      toast.success('Claim assigned');
      fetchClaims();
    } catch (error) {
      toast.error('Failed to assign claim');
    }
  };

  const handleAddComment = async (claimId) => {
    if (!newComment.trim()) return;

    try {
      await claimsAPI.addComment(claimId, newComment);
      toast.success('Comment added');
      setNewComment('');
      fetchClaims();
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      submitted: 'badge-warning',
      in_review: 'badge-info',
      resolved: 'badge-success',
    };
    return colors[status] || 'badge-info';
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Claims Management</h1>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Claims List */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-lg font-semibold mb-3">All Claims</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {claims.map((claim) => (
                  <button
                    key={claim.id}
                    onClick={() => setSelectedClaim(claim)}
                    className={`w-full text-left p-2 rounded text-sm transition-colors ${
                      selectedClaim?.id === claim.id
                        ? 'bg-blue-100 text-blue-900'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium truncate">{claim.title}</div>
                    <div className="text-xs text-gray-500">ID: {claim.id}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Claim Details */}
          <div className="lg:col-span-2">
            {selectedClaim ? (
              <div className="space-y-4">
                <div className="card">
                  <h2 className="text-xl font-semibold mb-4">{selectedClaim.title}</h2>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Description</p>
                      <p className="text-gray-800">{selectedClaim.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <select
                          value={selectedClaim.status}
                          onChange={(e) => handleStatusChange(selectedClaim.id, e.target.value)}
                          className="input text-sm"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="in_review">In Review</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Assign To</p>
                        <select
                          defaultValue={selectedClaim.assignedToId || ''}
                          onChange={(e) => handleAssign(selectedClaim.id, e.target.value)}
                          className="input text-sm"
                        >
                          <option value="">Unassigned</option>
                          {staff.map((person) => (
                            <option key={person.id} value={person.id}>
                              {person.fullName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comments */}
                <div className="card">
                  <h3 className="text-lg font-semibold mb-3">Comments</h3>
                  <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                    {selectedClaim.comments && selectedClaim.comments.map((comment) => (
                      <div key={comment.id} className="p-2 bg-gray-50 rounded text-sm">
                        <p className="font-medium">{comment.userId}</p>
                        <p className="text-gray-700">{comment.comment}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="input text-sm"
                    />
                    <button
                      onClick={() => handleAddComment(selectedClaim.id)}
                      className="btn-primary text-sm"
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card text-center py-8 text-gray-500">
                Select a claim to view details
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

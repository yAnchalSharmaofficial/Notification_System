
import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api, { secureRequest } from "../services/api";

const CHANNELS = [
  { key: "WHATSAPP", label: "WhatsApp", icon: "◉", color: "whatsapp" },
  { key: "EMAIL", label: "Email", icon: "✉", color: "email" },
  { key: "WEB_PUSH", label: "Web Push", icon: "⌁", color: "push" },
];

const emptyTemplate = {
  id: null,
  trigger: "",
  channel: "EMAIL",
  title: "",
  subject: "",
  body: "",
  is_enabled: true,
};

export default function Dashboard() {
  const [triggers, setTriggers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [templateModal, setTemplateModal] = useState(false);
  const [triggerModal, setTriggerModal] = useState(false);
  const [templateForm, setTemplateForm] = useState(emptyTemplate);

  const [testingTemplateId, setTestingTemplateId] = useState(null);

  const [triggerForm, setTriggerForm] = useState({
    name: "",
    event_key: "",
  });

  const loadTriggers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/triggers/");
      const data = response.data;
      setTriggers(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load notification triggers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTriggers();
  }, [loadTriggers]);

  const allTemplates = triggers.flatMap((trigger) => trigger.templates || []);
  const enabledTemplates = allTemplates.filter((item) => item.is_enabled).length;
  const activeTriggers = triggers.filter((item) => item.is_active).length;

  const openCreateTemplate = (trigger, channel) => {
    setTemplateForm({
      ...emptyTemplate,
      trigger: trigger.id,
      channel,
    });
    setTemplateModal(true);
  };

  const openEditTemplate = (template) => {
    setTemplateForm({
      ...emptyTemplate,
      ...template,
    });
    setTemplateModal(true);
  };

  const saveTemplate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        trigger: Number(templateForm.trigger),
        channel: templateForm.channel,
        title: templateForm.title,
        subject: templateForm.subject,
        body: templateForm.body,
        is_enabled: templateForm.is_enabled,
        variable_mapping: templateForm.variable_mapping || {},
      };

      if (templateForm.id) {
        await secureRequest(
          "patch",
          `/admin/templates/${templateForm.id}/`,
          payload
        );
      } else {
        await secureRequest("post", "/admin/templates/", payload);
      }

      setTemplateModal(false);
      await loadTriggers();
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "object"
          ? JSON.stringify(data)
          : "Unable to save template."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleTemplate = async (template) => {
    try {
      await secureRequest(
        "patch",
        `/admin/templates/${template.id}/`,
        { is_enabled: !template.is_enabled }
      );
      await loadTriggers();
    } catch (err) {
      setError("Unable to update template status.");
    }
  };

  const toggleTrigger = async (trigger) => {
    try {
      await secureRequest(
        "patch",
        `/admin/triggers/${trigger.id}/`,
        { is_active: !trigger.is_active }
      );
      await loadTriggers();
    } catch (err) {
      setError("Unable to update trigger status.");
    }
  };

  const saveTrigger = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await secureRequest("post", "/admin/triggers/", {
        name: triggerForm.name,
        event_key: triggerForm.event_key,
        is_active: true,
      });

      setTriggerModal(false);
      setTriggerForm({ name: "", event_key: "" });
      await loadTriggers();
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "object"
          ? JSON.stringify(data)
          : "Unable to create trigger."
      );
    } finally {
      setSaving(false);
    }
  };

  // Sends a test notification using the selected template.
const handleTestTemplate = async (templateId) => {
    try {
        setTestingTemplateId(templateId);

        const response = await secureRequest(
            "POST",
            `/admin/templates/${templateId}/test/`
        );

        alert(response.data.message || "Test notification sent successfully.");

    } catch (error) {
        console.error("Test notification error:", error);

        alert(
            error.response?.data?.detail ||
            "Unable to send test notification."
        );

    } finally {
        setTestingTemplateId(null);
    }
};
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Notifications</div>
            <h1>Notification Center</h1>
          </div>

          <div className="topbar-right">
            <div className="admin-avatar">A</div>
            <div className="admin-info">
              <strong>Administrator</strong>
              <span>Admin account</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-section">
            <div>
              <span className="section-kicker">OVERVIEW</span>
              <h2>Manage your notifications</h2>
              <p>
                Configure event triggers and manage messages across
                all your communication channels.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setTriggerModal(true)}
            >
              <span>＋</span> Create trigger
            </button>
          </section>

          {error && (
            <div className="error-banner">
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-purple">▦</div>
              <div>
                <span>Total triggers</span>
                <strong>{triggers.length}</strong>
                <small>{activeTriggers} active</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-blue">✉</div>
              <div>
                <span>Total templates</span>
                <strong>{allTemplates.length}</strong>
                <small>Across all channels</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-green">✓</div>
              <div>
                <span>Enabled templates</span>
                <strong>{enabledTemplates}</strong>
                <small>
                  {allTemplates.length - enabledTemplates} disabled
                </small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-orange">⌁</div>
              <div>
                <span>Channels</span>
                <strong>03</strong>
                <small>WhatsApp, Email, Push</small>
              </div>
            </div>
          </section>

          <section className="table-section">
            <div className="table-heading">
              <div>
                <h3>Notification triggers</h3>
                <p>Manage the templates associated with each event.</p>
              </div>

              <button className="secondary-button" onClick={loadTriggers}>
                ↻ Refresh
              </button>
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="loader-spinner"></div>
                <p>Loading notification triggers...</p>
              </div>
            ) : triggers.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▦</div>
                <h3>No triggers yet</h3>
                <p>Create your first notification trigger to get started.</p>
                <button
                  className="primary-button"
                  onClick={() => setTriggerModal(true)}
                >
                  Create first trigger
                </button>
              </div>
            ) : (
              <div className="trigger-list">
                {triggers.map((trigger) => (
                  <article className="trigger-card" key={trigger.id}>
                    <div className="trigger-header">
                      <div className="trigger-title">
                        <div className="trigger-symbol">⚡</div>
                        <div>
                          <h4>{trigger.name}</h4>
                          <span>{trigger.event_key}</span>
                        </div>
                      </div>

                      <div className="trigger-actions">
                        <span
                          className={
                            trigger.is_active
                              ? "status-badge active"
                              : "status-badge inactive"
                          }
                        >
                          {trigger.is_active ? "Active" : "Inactive"}
                        </span>

                        <button
                          className="text-button"
                          onClick={() => toggleTrigger(trigger)}
                        >
                          {trigger.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </div>

                    <div className="channel-grid">
                      {CHANNELS.map((channel) => {
                        const template = (trigger.templates || []).find(
                          (item) => item.channel === channel.key
                        );

                        return (
                          <div
                            className="channel-card"
                            key={channel.key}
                          >
                            <div className="channel-top">
                              <div className={`channel-icon ${channel.color}`}>
                                {channel.icon}
                              </div>
                              <span>{channel.label}</span>
                            </div>

                            {template ? (
                              <>
                                <div className="template-info">
                                  <strong>
                                    {template.title || template.subject || channel.label + " template"}
                                  </strong>
                                  <span>
                                    {template.is_enabled ? "Enabled" : "Disabled"}
                                  </span>
                                </div>

                                <div className="channel-actions">
                                  <button
                                    className="edit-button"
                                    onClick={() => openEditTemplate(template)}
                                  >
                                    Edit template
                                  </button>
                                  
                                  <button
                                    className={
                                      template.is_enabled
                                        ? "toggle-button enabled"
                                        : "toggle-button"
                                    }
                                    onClick={() => toggleTemplate(template)}
                                  >
                                    {template.is_enabled ? "ON" : "OFF"}
                                  </button>

                                  <button
                                      className="test-button"
                                      onClick={() => handleTestTemplate(template.id)}
                                      disabled={testingTemplateId === template.id}
                                      >
                                      {testingTemplateId === template.id ? (
                                        <>
                                          <span className="test-spinner"></span>
                                          Sending...
                                        </>
                                      ) : (
                                        <>
                                          <span>▷</span>
                                          Test
                                        </>
                                      )}
                                  </button>
                                </div>
                              </>
                            ) : (
                              <div className="no-template">
                                <span>Not configured</span>
                                <button
                                  onClick={() =>
                                    openCreateTemplate(trigger, channel.key)
                                  }
                                >
                                  + Add template
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {templateModal && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setTemplateModal(false);
          }}
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <span className="section-kicker">TEMPLATE CONFIGURATION</span>
                <h2>{templateForm.id ? "Edit template" : "Create template"}</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setTemplateModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveTemplate}>
              <label>Channel</label>
              <select
                value={templateForm.channel}
                onChange={(e) =>
                  setTemplateForm({
                    ...templateForm,
                    channel: e.target.value,
                  })
                }
                disabled={Boolean(templateForm.id)}
              >
                {CHANNELS.map((channel) => (
                  <option key={channel.key} value={channel.key}>
                    {channel.label}
                  </option>
                ))}
              </select>

              <label>Template title</label>
              <input
                value={templateForm.title}
                onChange={(e) =>
                  setTemplateForm({
                    ...templateForm,
                    title: e.target.value,
                  })
                }
                placeholder="Enter template title"
              />

              {templateForm.channel === "EMAIL" && (
                <>
                  <label>Email subject</label>
                  <input
                    value={templateForm.subject}
                    onChange={(e) =>
                      setTemplateForm({
                        ...templateForm,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Enter email subject"
                    required
                  />
                </>
              )}

              <label>Message body</label>
              <textarea
                value={templateForm.body}
                onChange={(e) =>
                  setTemplateForm({
                    ...templateForm,
                    body: e.target.value,
                  })
                }
                placeholder="Write your notification message..."
                rows={5}
                required
              />

              <div className="variable-hint">
                Tip: Use your configured template variables in the message.
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setTemplateModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {triggerModal && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setTriggerModal(false);
          }}
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <span className="section-kicker">EVENT CONFIGURATION</span>
                <h2>Create trigger</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setTriggerModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveTrigger}>
              <label>Trigger name</label>
              <input
                value={triggerForm.name}
                onChange={(e) =>
                  setTriggerForm({
                    ...triggerForm,
                    name: e.target.value,
                  })
                }
                placeholder="e.g. Password Reset"
                required
              />

              <label>Event key</label>
              <input
                value={triggerForm.event_key}
                onChange={(e) =>
                  setTriggerForm({
                    ...triggerForm,
                    event_key: e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9_-]/g, "_"),
                  })
                }
                placeholder="e.g. PASSWORD_RESET"
                required
              />

              <div className="variable-hint">
                Use a unique event key. It is used by the backend dispatcher.
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setTriggerModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create trigger"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

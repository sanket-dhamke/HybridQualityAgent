from agent.demo_data.adapters.jira import JiraAdapter
from agent.demo_data.adapters.salesforce import SalesforceAdapter
from agent.demo_data.adapters.sap import SapAdapter
from agent.demo_data.adapters.servicenow import ServiceNowAdapter
from agent.demo_data.adapters.zendesk import ZendeskAdapter

ADAPTERS = {
    "jira": JiraAdapter,
    "salesforce": SalesforceAdapter,
    "sap": SapAdapter,
    "servicenow": ServiceNowAdapter,
    "zendesk": ZendeskAdapter,
}


def build_adapter(name: str, store_path=None):
    cls = ADAPTERS.get(name) or JiraAdapter
    return cls(store_path=store_path)

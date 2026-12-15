from agent.demo_data.adapters.jira import JiraAdapter
from agent.demo_data.adapters.salesforce import SalesforceAdapter
from agent.demo_data.adapters.sap import SapAdapter

ADAPTERS = {
    "jira": JiraAdapter,
    "salesforce": SalesforceAdapter,
    "sap": SapAdapter,
}


def build_adapter(name: str, store_path=None):
    cls = ADAPTERS.get(name) or JiraAdapter
    return cls(store_path=store_path)

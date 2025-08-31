"""
Imports the Connect_Firebase module, which provides a connection to the Firebase database.
"""
import Connect_Firebase 
from functools import lru_cache

appliance_ref = Connect_Firebase.db.collection('Appliance')
appliance_data = {}


def Appliance_Reading():
    try:
        docs = appliance_ref.stream()
        for doc in docs:
            appliance_data[doc.id] = doc.to_dict()
        return appliance_data
    except Exception as e:
        return f"An error occurred: {e}"


def Appliance_writing(appliance_id,Condition):
    data_list = {'Condition': Condition}
    doc_ref = appliance_ref .document(appliance_id)
    print(appliance_id)
    try:
        doc_ref.set(data_list)
        print(f"Document '{appliance_id}' successfully written!")
        new_read = Appliance_Reading()
        if Condition == new_read[appliance_id]['Condition']:
            return True
    except Exception as e:
        return f"An error occurred while writing document '{appliance_id}': {e}"


import Connect_Firebase 
from functools import lru_cache

appliance_ref = Connect_Firebase.db.collection('room1')
appliance_data = {}

def room1_Appliance_Reading():
    try:
        docs = appliance_ref.stream()
        for doc in docs:
            appliance_data[doc.id] = doc.to_dict()
        print(appliance_data)
        return appliance_data
    except Exception as e:
        return f"An error occurred: {e}"


def Room1_Appliance_writing(appliance_id,Condition):
    data_list = {'condition': Condition}
    doc_ref = appliance_ref .document(appliance_id)
    print(appliance_id)
    try:
        doc_ref.set(data_list)
        print(f"Document '{appliance_id}' successfully written!")
        new_read = room1_Appliance_Reading()
        if Condition == new_read[appliance_id]['condition']:
            return True
    except Exception as e:
        return f"An error occurred while writing document '{appliance_id}': {e}"
room1_Appliance_Reading()
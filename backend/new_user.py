import Connect_Firebase
import datetime
from Mail_Sending import GenerateMail

db_ref = Connect_Firebase.db.collection('User')


users = {}
lastid = 0 
userIds = []
emails = []
sub_collection_data = {}
def refresh():
    docs = db_ref.stream()
    global users, userIds, lastid
    userIds = []
    for doc in docs:
        users[doc.id] = doc.to_dict()
        # userIds.append(users[doc.id]['UserID'])
        # emails.append(users[doc.id]['Email'])
        # lastid = int(doc.id.replace("ID", ""))
        user_list = list(users.keys())
        print(user_list)
        # sub_collection_ref = db_ref.document(users).collection('SubCollectionName')  # Replace with your sub-collection name
        # sub_docs = sub_collection_ref.stream()
        
        # for sub_doc in sub_docs:
        #     sub_collection_data[sub_doc.id] = sub_doc.to_dict()
        
    print(sub_collection_data)    
    
refresh()
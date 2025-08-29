from flask import Flask, request, jsonify
import requests 
import os 

app = Flask(__name__)

env_var = os.environ.get('BEARER_TKN_BUILDERA')

@app.route('/searchContact', methods=['POST'])
def search():
    try:
        data = request.get_json()
        print("📩 Data received from node:", data)

        number = data.get('number')
        message = data.get('message')
        if not number:
            return jsonify({"status": "error", "message": "Number not received"}), 400

        headers = {
            "Authorization": env_var,
            "AppId": "3",
            "Host": "api.macrosales.ae"
        }
        url = 'https://api.macrosales.ae/v2/contacts/find'
        payload = {"phone": f"+{number}"}

        response = requests.post(url, headers=headers, json=payload, verify=False)
        api_data = response.json()

        print("📡 Response from macroApi:", api_data)
        if(api_data['success'] == True):
            addNote(api_data['contact']['id'],message) 
        return jsonify({"status": "ok", "received": number, "api_response": api_data,"client_exists":api_data['success']})

    except Exception as e:
        print("❌ Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500

def addNote(client_id,message):
    headers = {
            "Authorization": env_var,
            "AppId": "3",
            "Host": "api.macrosales.ae"
        }
    url = "https://api.macrosales.ae/v2/contacts/addNote"
    payload = {
        "id": client_id,
        "note": message
    }
    response = requests.post(url,headers=headers,json=payload,verify=False)
    print(response.json())

if __name__ == '__main__':
    app.run(debug=True)
from aiohttp import ClientSession
from django.db import connection
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt


@csrf_exempt
def report_rows(request):
    order = request.GET.get("order", "created_at")
    with connection.cursor() as cursor:
        cursor.execute("SELECT id, name FROM reports ORDER BY " + order)
        return JsonResponse({"rows": cursor.fetchall()})


def report_title(request):
    return HttpResponse("<h1>" + request.GET.get("title", "") + "</h1>")


async def mirror(request):
    async with ClientSession() as session:
        async with session.get(request.GET["source"]) as response:
            return HttpResponse(await response.read())
